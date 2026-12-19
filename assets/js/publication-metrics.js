const starFormat = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const downloadFormat = new Intl.NumberFormat("en-US");
const cacheDuration = 60 * 60 * 1000;

async function updateCount(element, url, field, format) {
  const key = "publication:" + url;
  const display = value => {
    element.textContent = format(value);
  };

  try {
    const cached = JSON.parse(localStorage.getItem(key));
    if (Number.isInteger(cached?.value) && cached.value >= 0) {
      display(cached.value);
      if (Date.now() - cached.time < cacheDuration) return;
    }
  } catch {
    // Storage can be disabled by the browser.
  }

  try {
    const response = await fetch(url);
    if (!response.ok) return;
    const value = (await response.json())[field];
    if (!Number.isInteger(value) || value < 0) return;
    display(value);
    localStorage.setItem(key, JSON.stringify({ value, time: Date.now() }));
  } catch {
    // Keep the cached or initial count if the network is unavailable.
  }
}

for (const link of document.querySelectorAll(".github-stars")) {
  const url = "https://api.github.com/repos" + link.pathname;
  updateCount(link.querySelector(".star-count"), url, "stargazers_count",
    value => starFormat.format(value).replace("K", "k"));
}

for (const link of document.querySelectorAll(".hf-dataset")) {
  const url = "https://huggingface.co/api" + link.pathname + "?expand=downloadsAllTime";
  updateCount(link.querySelector(".download-count"), url, "downloadsAllTime",
    value => downloadFormat.format(value) + (value === 1 ? " download" : " downloads"));
}
