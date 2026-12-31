const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')
const path = require('node:path')
const {chromium} = require('playwright-core')

const viewport = {width: 1280, height: 800}

;(async () => {
  const browser = await chromium.launch({channel: 'chrome', args: ['--enable-unsafe-swiftshader']})
  try {
    const page = await browser.newPage({viewport})
    await page.addInitScript(() => {
      window.requestAnimationFrame = callback => { window.nextFrame = callback }
    })
    await page.goto(pathToFileURL(path.resolve('index.html')).href, {timeout: 90000})
    await page.locator('#destination option[value="b:0"]').waitFor({state: 'attached'})

    const tick = time => page.evaluate(time => {
      const callback = window.nextFrame
      if (!callback) return false
      window.nextFrame = null
      callback(time)
      return true
    }, time)
    const assertFocused = async locator => {
      const box = await locator.boundingBox()
      assert.ok(box, 'Focused location label should be visible')
      assert.ok(Math.abs(box.x + box.width / 2 - viewport.width / 2) < 90,
        `Expected focused label near screen center; got x=${box.x + box.width / 2}`)
      assert.ok(box.y + box.height > 0 && box.y < viewport.height,
        `Focused label should remain in view; got y=${box.y}`)
    }

    await tick(1000)
    const mode = page.locator('#mode')
    assert.equal(await mode.innerText(), '回到步行')
    await mode.click()
    await tick(1008)
    const initialWalkingView = await page.locator('canvas').last().screenshot()
    await page.keyboard.down('w')
    await tick(1024)
    await page.keyboard.up('w')
    assert.notDeepEqual(await page.locator('canvas').last().screenshot(), initialWalkingView,
      'The initial walking start should not trap the player inside a building')
    await mode.click()
    await tick(1040)
    await page.evaluate(() => {
      window.labelStyleMutations = 0
      const observer = new MutationObserver(records => { window.labelStyleMutations += records.length })
      document.querySelectorAll('.tag').forEach(tag => {
        observer.observe(tag, {attributes: true, attributeFilter: ['style']})
      })
      window.labelStyleObserver = observer
    })
    assert.equal(await page.evaluate(() => window.nextFrame ?? null), null,
      'The static bird\'s-eye view should not keep requesting animation frames')
    assert.equal(await tick(1056), false)
    assert.equal(await tick(1072), false)
    assert.equal(await page.evaluate(() => window.labelStyleMutations), 0,
      'Aerial labels should not be repositioned on unchanged frames')

    await page.getByRole('button', {name: '成功校區', exact: true}).click()
    await tick(1100)
    await assertFocused(page.locator('.campusTag').filter({hasText: '成功校區'}))
    const angle = page.locator('#angle')
    await page.evaluate(() => { window.labelStyleMutations = 0 })
    await angle.click()
    await tick(1110)
    assert.equal(await angle.innerText(), '切換斜視')
    assert.ok(await page.evaluate(() => window.labelStyleMutations) > 0,
      'Changing the bird\'s-eye angle should reposition its labels')
    await angle.click()
    await tick(1120)
    assert.equal(await angle.innerText(), '切換正俯視')

    await page.locator('#destination').selectOption({label: '總圖書館'})
    await tick(1200)
    assert.equal(await page.locator('#names').innerText(), '顯示樓名')
    await page.locator('#names').click()
    await tick(1300)
    await assertFocused(page.locator('.buildingTag').filter({hasText: '總圖書館'}))

    await mode.click()
    assert.equal(await mode.innerText(), '全校鳥瞰')
    assert.equal(await page.locator('body').evaluate(el => el.classList.contains('air')), false)
    await tick(1400)
    const viewBeforeWalking = await page.locator('canvas').last().screenshot()
    await page.keyboard.down('w')
    await tick(1416)
    await page.keyboard.up('w')
    assert.notDeepEqual(await page.locator('canvas').last().screenshot(), viewBeforeWalking,
      'Walking from a selected building should move the camera instead of starting inside its collision box')

    await page.getByRole('button', {name: '光復校區', exact: true}).click()
    await tick(1400)
    assert.equal(await mode.innerText(), '回到步行')
    assert.equal(await page.locator('body').evaluate(el => el.classList.contains('air')), true)
    await assertFocused(page.locator('.campusTag').filter({hasText: '光復校區'}))

    await mode.click()
    await mode.click()
    assert.equal(await mode.innerText(), '回到步行')
    await tick(1500)
    await page.evaluate(() => { window.labelStyleMutations = 0 })
    await page.setViewportSize({width: 1024, height: 700})
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await tick(1516)
    assert.ok(await page.evaluate(() => window.labelStyleMutations) > 0,
      'Resizing the viewport should reframe the bird\'s-eye labels')
    console.log('NCKU campus and building navigation passed')

    const mobilePage = await browser.newPage({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true})
    await mobilePage.addInitScript(() => {
      window.requestAnimationFrame = callback => { window.nextFrame = callback }
    })
    await mobilePage.goto(pathToFileURL(path.resolve('index.html')).href, {timeout: 90000})
    await mobilePage.locator('#destination option[value="b:0"]').waitFor({state: 'attached'})
    const mobileTick = time => mobilePage.evaluate(time => {
      const callback = window.nextFrame
      if (!callback) return false
      window.nextFrame = null
      callback(time)
      return true
    }, time)
    await mobileTick(1000)
    assert.equal(await mobilePage.locator('#pad').isVisible(), true, 'Touch movement pad should appear on mobile')
    await mobilePage.getByRole('button', {name: '成功校區', exact: true}).click()
    await mobileTick(1016)
    await mobilePage.locator('#mode').click()
    await mobileTick(1032)
    const up = mobilePage.locator('#pad button[data-k="KeyW"]')
    const padBox = await up.boundingBox()
    assert.ok(padBox, 'Mobile forward control should be visible')
    const mobileViewBefore = await mobilePage.locator('canvas').last().screenshot()
    await mobilePage.mouse.move(padBox.x + padBox.width / 2, padBox.y + padBox.height / 2)
    await mobilePage.mouse.down()
    await mobileTick(1048)
    await mobilePage.mouse.up()
    assert.notDeepEqual(await mobilePage.locator('canvas').last().screenshot(), mobileViewBefore,
      'Touch movement pad should move the camera from a campus selection')
    console.log('NCKU mobile movement control passed')
  } finally {
    await browser.close()
  }
})().catch(error => {
  console.error(error)
  process.exitCode = 1
})
