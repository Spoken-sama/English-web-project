document.addEventListener("DOMContentLoaded", () => {
  const target = document.getElementById("typewriter-text");
  if (!target) return;

  const messages = [
    "8,313 casualties reported in Egypt's Western Desert since 1982.",
    "7,617 people injured and 696 killed in historical official reporting.",
    "In 2024: 8 casualties from improvised mine incidents (2 killed, 6 injured)."
  ];

  let msgIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const typeSpeed = 42;
  const deleteSpeed = 24;
  const holdAfterType = 1400;
  const holdAfterDelete = 380;

  const tick = () => {
    const message = messages[msgIndex];

    if (!deleting) {
      charIndex += 1;
      target.textContent = message.slice(0, charIndex);

      if (charIndex === message.length) {
        deleting = true;
        setTimeout(tick, holdAfterType);
        return;
      }

      setTimeout(tick, typeSpeed);
      return;
    }

    charIndex -= 1;
    target.textContent = message.slice(0, Math.max(0, charIndex));

    if (charIndex === 0) {
      deleting = false;
      msgIndex = (msgIndex + 1) % messages.length;
      setTimeout(tick, holdAfterDelete);
      return;
    }

    setTimeout(tick, deleteSpeed);
  };

  target.textContent = "";
  tick();
});
