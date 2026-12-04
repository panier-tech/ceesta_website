const VIDEO_EXT = /\.(mp4|webm|mov)(?:[?#]|$)/i;

function escapeAttr(value) {
  return String(value).replace(/[&"<>]/g, (char) => ({
    "&": "&amp;",
    '"': "&quot;",
    "<": "&lt;",
    ">": "&gt;",
  })[char]);
}

export function remarkVideo() {
  return (tree) => {
    function transform(node) {
      if (node.type === "image" && VIDEO_EXT.test(node.url)) {
        const src = escapeAttr(node.url);
        const label = node.alt
          ? ` aria-label="${escapeAttr(node.alt)}"`
          : "";

        node.type = "html";
        node.value = `<video src="${src}" controls playsinline preload="metadata"${label}></video>`;
        delete node.url;
        delete node.alt;
        delete node.title;
        return;
      }

      if (node.children) {
        node.children.forEach(transform);
      }
    }

    transform(tree);
  };
}

