// YouTube Shorts linked from the exercise poster.
// An empty entry keeps the link to the corresponding edited MP4.
const youtubeLinks = {
  "bench-setup": "https://youtube.com/shorts/h8qQXujxkjw?feature=share",
  "leg-curls": "https://youtube.com/shorts/CrcBIrAQGgc",
  "leg-extensions": "https://youtube.com/shorts/fqG3kpeWIMA",
  "hip-thrusts": "https://youtube.com/shorts/4DcdsRCfXjA",
  "single-arm-row": "https://youtube.com/shorts/GNSLyPUWRso",
  "upright-row": "https://youtube.com/shorts/9AygFF-SK54",
  "lat-pull-downs": "https://youtube.com/shorts/eoeCXa0B3qQ",
  "flat-db-fly": "https://youtube.com/shorts/qJkf6wJTFEQ",
  "shoulder-press": "https://youtube.com/shorts/M6dcQ8zpdPc",
  "incline-db-press": "https://youtube.com/shorts/PX353oG7QUk"
};

const dialog = document.querySelector("#video-dialog");
const screen = document.querySelector("#player-screen");
const title = document.querySelector("#player-title");
const youtubeLink = document.querySelector("#youtube-link");
let opener;

function openPlayer(link, localFile, address) {
  opener = link;
  const label = link.querySelector(".name")?.textContent || "Weight bench setup";
  title.textContent = label;
  youtubeLink.parentElement.hidden = !address;
  if (address) youtubeLink.href = address;
  dialog.showModal();

  if (location.protocol === "file:" || !address) {
    const video = document.createElement("video");
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute("aria-label", label);
    video.addEventListener("error", () => {
      if (!screen.contains(video)) return;
      const message = document.createElement("p");
      message.textContent = address
        ? "The local video is unavailable. Use the YouTube link below to watch."
        : "The video file could not be opened.";
      screen.replaceChildren(message);
    });
    video.src = localFile;
    screen.replaceChildren(video);
  } else {
    const videoId = new URL(address).pathname.split("/").pop();
    const frame = document.createElement("iframe");
    frame.title = label + " on YouTube";
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = "https://www.youtube-nocookie.com/embed/" + videoId + "?autoplay=1&playsinline=1";
    screen.replaceChildren(frame);
  }
}

for (const link of document.querySelectorAll("a[data-video]")) {
  const localFile = link.href;
  const address = youtubeLinks[link.dataset.video];
  if (address) link.href = address;
  if (typeof dialog.showModal !== "function") continue;
  link.setAttribute("aria-haspopup", "dialog");
  link.addEventListener("click", event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openPlayer(link, localFile, address);
  });
}

document.querySelector("#close-player").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  const video = screen.querySelector("video");
  screen.replaceChildren();
  if (video) {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }
  opener?.focus({ preventScroll: true });
});
