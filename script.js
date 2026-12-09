const dialog = document.querySelector(".lightbox");
const fullImage = dialog.querySelector("img");
const close = dialog.querySelector(".close");
let trigger;

document.querySelectorAll("[data-image]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (typeof dialog.showModal !== "function" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = link;
    fullImage.src = link.dataset.image;
    fullImage.alt = link.querySelector("img").alt;
    dialog.classList.toggle("is-long", link.hasAttribute("data-long"));
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});

close.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  fullImage.removeAttribute("src");
  dialog.classList.remove("is-long");
  trigger?.focus();
});

const largeDeck = document.querySelector("[data-deck]");
const deckStatus = document.querySelector("#deck-status");
if (location.protocol === "file:") {
  largeDeck.href = "../local-originals/jellycat.pptx";
} else {
  let downloading = false;
  largeDeck.addEventListener("click", async (event) => {
    event.preventDefault();
    if (downloading) return;
    downloading = true;
    deckStatus.textContent = "正在准备原版 PPT…";
    try {
      const parts = [];
      for (let part = 1; part <= 6; part += 1) {
        const response = await fetch(`slides/jellycat-part-${part}.bin`);
        if (!response.ok) throw new Error("Download failed");
        parts.push(await response.blob());
        deckStatus.textContent = `正在准备原版 PPT（${part}/6）…`;
      }
      const original = new Blob(parts, { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
      if (original.size !== 117515326) throw new Error("Incomplete download");
      const url = URL.createObjectURL(original);
      const save = document.createElement("a");
      save.href = url;
      save.download = "Jellycat游戏营销.pptx";
      document.body.append(save);
      save.click();
      save.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      deckStatus.textContent = "原版 PPT 已开始保存。";
    } catch {
      deckStatus.textContent = "下载未完成，请重新点击下载。";
    } finally {
      downloading = false;
    }
  });
}

const door = document.querySelector("#open-door");
const doorLabel = document.querySelector("#door-label");
const doorway = document.querySelector("#doorway");
const contents = document.querySelector("#folders");
let opening = false;
function enterHouse() {
  if (opening) return;
  opening = true;
  doorway.classList.add("is-open");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => {
    history.replaceState(null, "", "#folders");
    contents.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
    document.querySelector("#folder-title").focus({ preventScroll: true });
    opening = false;
  }, reduced ? 0 : 490);
}
door.addEventListener("click", enterHouse);
doorLabel.addEventListener("click", enterHouse);
