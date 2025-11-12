// Utils/helpers.js
// Helper methods for test automation

export async function expectVisible(page, selector, message = '') {
    const visible = await page.isVisible(selector);
    if (!visible) throw new Error(message || `Element not visible: ${selector}`);
}

