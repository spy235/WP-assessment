const androidKeys = {
  "+": ["op_add", "iv_jia"],
  "-": ["op_sub", "iv_jian"],
  "×": ["op_mul", "iv_cheng"],
  "÷": ["op_div", "iv_chu"],
  "=": ["eq", "iv_deng"],
  C: ["clr", "iv_c"],
  AC: ["clr", "iv_c"]
};

function buttonSelectors(key) {
  const digit = /^\d$/.test(key);
  const ids = digit ? [`digit_${key}`, `iv_${key}`] : androidKeys[key];
  if (!ids) return [];
  return [
    `id=com.google.android.calculator:id/${ids[0]}`,
    `id=com.android.calculator2:id/${ids[0]}`,
    `id=com.ulsumobile.calculator:id/${ids[1]}`
  ];
}

async function tryTap(key) {
  for (const selector of buttonSelectors(key)) {
    const button = await $(selector);
    if (await button.isExisting()) {
      await button.click();
      return true;
    }
  }
  return false;
}

class CalculatorPage {
  async dismissStartupWarning() {
    await driver.pause(1000);
    const ok = await $("id=android:id/button1");
    if (await ok.isExisting()) await ok.click();
  }

  async clear() {
    if (!(await tryTap("AC")) && !(await tryTap("C"))) {
      console.log("Clear button was not found; continuing.");
    }
  }

  async enterSequence(tokens) {
    for (const token of tokens) {
      const keys = /^\d+$/.test(token) ? String(token) : [token];
      for (const key of keys) {
        if (!(await tryTap(key))) {
          throw new Error("Unable to tap symbol on this calculator: " + key);
        }
      }
    }
  }

  async readResult() {
    const selectors = [
      "id=com.ulsumobile.calculator:id/edit_input",
      "id=com.ulsumobile.calculator:id/result",
      "id=com.google.android.calculator:id/result_final",
      "id=com.android.calculator2:id/result",
      "id=com.android.calculator2:id/result_final"
    ];
    let firstNonEmpty;
    for (const selector of selectors) {
      const element = await $(selector);
      if (await element.isExisting()) {
        const raw = await element.getText();
        if (!raw) continue;
        const cleaned = raw.replace(/[,\s]/g, "").replace(/^=/, "");
        if (/^-?\d+(\.\d+)?$/.test(cleaned)) return cleaned;
        if (!firstNonEmpty) firstNonEmpty = cleaned;
      }
    }
    if (firstNonEmpty) return firstNonEmpty;
    throw new Error("Unable to read result");
  }
}

module.exports = new CalculatorPage();
