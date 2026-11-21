import { expect, test } from '@playwright/test'
test('full browser workflow and persistence', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 1080 })
  await page.goto('/games/1')
  await expect(page).toHaveURL(/login/)
  await page.screenshot({
    path: 'test-results/login-desktop.png',
    fullPage: true,
  })
  await page.getByRole('button', { name: 'Take a seat' }).click()
  await expect(page.getByText('Username is required.')).toBeVisible()
  await page.getByLabel('Username').fill('Alex')
  await page.getByLabel('Password', { exact: true }).fill('demo')
  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute(
    'type',
    'text',
  )
  await page.getByRole('button', { name: 'Take a seat' }).click()
  await expect(page.locator('.game-card')).toHaveCount(8)
  await page.screenshot({
    path: 'test-results/shelf-desktop.png',
    fullPage: true,
  })
  await page.reload()
  await expect(page.locator('.game-card')).toHaveCount(8)
  await page.getByLabel('Search by title').fill('WONDERS')
  await page.getByLabel('Filter by category').selectOption('Strategy')
  await page.getByLabel('Number of players').fill('4')
  await page.getByLabel('Maximum duration in minutes').fill('60')
  await expect(page.locator('.game-card')).toHaveCount(1)
  await page.getByRole('button', { name: 'Reset filters' }).click()
  await page.getByRole('link', { name: 'Add a game' }).click()
  await page.screenshot({
    path: 'test-results/add-desktop.png',
    fullPage: true,
  })
  await page.getByLabel('Game title').fill('Browser Adventure')
  await page.getByRole('button', { name: 'Add to my shelf' }).click()
  await expect(
    page.getByRole('heading', { name: 'Browser Adventure', exact: true }),
  ).toBeVisible()
  const gameUrl = page.url()
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Browser Adventure', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Edit game' }).click()
  await page.getByLabel('Game title').fill('Browser Adventure Deluxe')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(
    page.getByRole('heading', {
      name: 'Browser Adventure Deluxe',
      exact: true,
    }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Rate 5 out of 5' }).click()
  await expect(
    page.getByRole('button', { name: 'Rate 5 out of 5' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Lend to a friend' }).click()
  await page.getByLabel('Borrower name').fill('Morgan')
  await page.getByRole('button', { name: 'Confirm lending' }).click()
  await expect(page.getByText('Morgan', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('Morgan', { exact: true })).toBeVisible()
  await page.screenshot({
    path: 'test-results/details-desktop.png',
    fullPage: true,
  })
  await page.getByRole('button', { name: 'Mark as returned' }).click()
  await expect(page.getByText('Ready for game night')).toBeVisible()
  await page.getByRole('button', { name: 'Delete game' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Browser Adventure Deluxe')
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await page.getByRole('button', { name: 'Delete game' }).click()
  await dialog.getByRole('button', { name: 'Delete game' }).click()
  await expect(page.locator('.game-card')).toHaveCount(8)
  await page.reload()
  await expect(page.locator('.game-card')).toHaveCount(8)
  await page.goto(gameUrl)
  await expect(
    page.getByRole('heading', { name: 'This game isn’t on the shelf.' }),
  ).toBeVisible()
  await page.goto('/')
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL(/login/)
  await page.reload()
  await expect(page).toHaveURL(/login/)
  expect(errors).toEqual([])
})
test('mobile pages fit the viewport and remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/login')
  await page.screenshot({
    path: 'test-results/login-mobile.png',
    fullPage: true,
  })
  await page.getByLabel('Username').fill('Mobile Player')
  await page.getByLabel('Password', { exact: true }).fill('demo')
  await page.getByRole('button', { name: 'Take a seat' }).click()
  await expect(page.locator('.game-card')).toHaveCount(8)
  for (const path of ['/', '/games/new', '/games/1']) {
    await page.goto(path)
    await expect(page.locator('.app-header')).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
    await page.screenshot({
      path: `test-results/mobile-${path === '/' ? 'shelf' : path.endsWith('new') ? 'add' : 'details'}.png`,
      fullPage: true,
    })
  }
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/')
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
})
