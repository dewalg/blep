// The two things to try on the landing page: a conversation to send stickers in, and the expression dial. Everything is
// made up (scripts/make-demo-cast.sh), and nothing typed or tapped here goes anywhere but stats.js's two "tried it" counts.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const art = name => `art/${name}.avif`;
  const make = (tag, properties = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), properties);
    element.append(...children);
    return element;
  };
  const say = (name, more) => window.blepStats?.(name, more);

  // RemixEmotions.builtin (StickerCore): the app's reactions, in its order.
  const reactions = {
    original: ["🙂", "smiling a little"], laughing: ["😂", "laughing"], crying: ["😭", "crying"], heart_eyes: ["😍", "with heart eyes"],
    wow: ["😮", "amazed"], shocked: ["😱", "shocked"], phew: ["😅", "relieved"], wink: ["😉", "winking"], kiss: ["😘", "blowing a kiss"],
    smirk: ["😏", "smirking"], eye_roll: ["🙄", "rolling their eyes"], unamused: ["😒", "unamused"], skeptical: ["🤨", "skeptical"],
    angry: ["😡", "angry"], grimace: ["😬", "grimacing"], sleepy: ["😴", "asleep"], pleading: ["🥺", "pleading"], flushed: ["😳", "blushing"],
    zany: ["🤪", "being silly"], cool: ["😎", "in sunglasses"], star_struck: ["🤩", "star-struck"],
  };
  const nameOf = who => who[0].toUpperCase() + who.slice(1);
  const describe = sticker => {
    const [who, ...reaction] = sticker.split("-");
    return `${nameOf(who)}, ${reactions[reaction.join("-")][1]}`;
  };

  // MARK: The conversation

  const people = {
    Favorites: ["sam-laughing", "maya-heart_eyes", "leo-star_struck", "jess-shocked", "kai-crying", "sam-cool", "maya-kiss", "leo-angry"],
    Sam: ["sam-original", "sam-shocked", "sam-pleading", "sam-wink", "sam-sleepy", "sam-grimace", "sam-zany", "sam-skeptical"],
    Maya: ["maya-original", "maya-laughing", "maya-shocked", "maya-angry", "maya-wow", "maya-zany", "maya-crying", "maya-cool"],
    Leo: ["leo-original", "leo-laughing", "leo-unamused", "leo-crying", "leo-cool", "leo-wink", "leo-kiss", "leo-star_struck"],
    Jess: ["jess-original", "jess-wink", "jess-heart_eyes", "jess-sleepy", "jess-angry", "jess-zany", "jess-shocked"],
  };
  const answers = {
    original: "my new lock screen", laughing: "I can hear this one", crying: "it was ONE parking ticket", heart_eyes: "is this about the pizza",
    wow: "go on…", shocked: "wait what happened", wink: "absolutely not", kiss: "gross. send another", unamused: "ok ok I’m leaving now",
    skeptical: "it’s true, I have photos", angry: "we said we’re sorry", grimace: "so it’s broken", sleepy: "it is 2pm",
    pleading: "fine. take the last slice", zany: "this is my new contact photo", cool: "it’s raining", star_struck: "you got the tickets??",
  };
  const phone = document.getElementById("demo");
  const thread = phone.querySelector(".thread"), strip = phone.querySelector(".strip"), grid = phone.querySelector(".grid");
  let sent = 0, answering, shownLink = false;

  function add(element) {
    thread.append(element);
    thread.scrollTop = thread.scrollHeight;
    if (!still.matches && !element.matches(".sticker")) {
      element.animate([{ opacity: 0, transform: "translateY(10px) scale(0.94)" }, {}], { duration: 200, easing: "ease-out" });
    }
    return element;
  }
  const bubble = (from, ...content) => make("div", { className: from ? "said them" : "said me" },
    ...(from ? [make("i", { textContent: from })] : []), make("p", {}, ...content));

  // From its place in the grid to its place in the conversation.
  function fly(tile, picture) {
    if (still.matches) return;
    const home = phone.getBoundingClientRect(), from = tile.getBoundingClientRect(), to = picture.getBoundingClientRect();
    const copy = make("img", { src: picture.src, alt: "", className: "flying" });
    copy.style.width = `${to.width}px`;
    phone.append(copy);
    const x = to.left - home.left - phone.clientLeft, y = to.top - home.top - phone.clientTop, small = from.height / to.height;
    picture.style.visibility = "hidden";
    copy.animate([
      { transform: `translate(${from.left - home.left - (to.width - from.width) / 2}px, ${from.top - home.top - (to.height - from.height) / 2}px) scale(${small})` },
      { transform: `translate(${x}px, ${y - 14}px) scale(1.12) rotate(-5deg)`, offset: 0.72 },
      { transform: `translate(${x}px, ${y}px)` },
    ], { duration: 430, easing: "cubic-bezier(0.3, 0.7, 0.3, 1)" }).finished.finally(() => { copy.remove(); picture.style.visibility = ""; });
  }

  function send(sticker, tile) {
    const picture = make("img", { src: art(sticker), alt: `Sticker of ${describe(sticker)}` });
    picture.height = 112;
    add(make("div", { className: "said me sticker" }, picture));
    fly(tile, picture);
    if (++sent === 1) say("Site.stickerTapped");
    clearTimeout(answering);
    thread.querySelector(".typing")?.remove();
    answering = setTimeout(() => answer(sticker), 650);
  }

  function answer(sticker) {
    const [who, reaction] = sticker.split("-");
    const others = ["Maya", "Leo", "Jess", "Kai"].filter(name => name.toLowerCase() !== who);
    const from = others[sent % others.length], asks = sent >= 3 && !shownLink;
    const dots = bubble(from, make("b"), make("b"), make("b"));
    dots.classList.add("typing");
    add(dots);
    answering = setTimeout(() => {
      dots.remove();
      add(bubble(from, asks ? "ok where do I get this" : answers[reaction]));
      if (!asks) return;
      shownLink = true;
      answering = setTimeout(() => {
        const link = make("a", { href: document.querySelector("[data-get]").href },
          make("img", { src: "art/preview.jpg", alt: "", width: 1200, height: 630 }), make("span", {}, "Get Blep", make("small", { textContent: "testflight.apple.com" })));
        link.dataset.get = "chat";
        add(make("div", { className: "said me link" }, link));
      }, 700);
    }, 900);
  }

  function show(person) {
    for (const button of strip.children) button.setAttribute("aria-pressed", button.dataset.person === person);
    grid.replaceChildren(...people[person].map(sticker => {
      const picture = make("img", { src: art(sticker), alt: "" }), button = make("button", { type: "button" }, picture);
      button.setAttribute("aria-label", `Send ${describe(sticker)}`);
      button.onclick = () => send(sticker, picture);
      return button;
    }));
  }
  strip.replaceChildren(...Object.entries(people).map(([person, stickers]) => {
    const button = make("button", { type: "button" }, make("span", {}, make("img", { src: art(stickers[0]), alt: "" })), person);
    button.dataset.person = person;
    button.onclick = () => show(person);
    return button;
  }));
  show("Favorites");

  // MARK: The expression dial

  const faces = document.getElementById("faces"), stage = faces.querySelector(".stage img"), dial = faces.querySelector(".dial");
  const names = Object.keys(reactions);
  let current = 0, touched = false;
  dial.replaceChildren(...names.map((name, index) => {
    const button = make("button", { type: "button", textContent: reactions[name][0] });
    button.setAttribute("aria-label", nameOf(name).replace("_", " "));
    button.setAttribute("aria-pressed", index === 0);
    button.onclick = () => { tried(); turn(index); };
    return button;
  }));
  const step = () => dial.children[1].offsetLeft - dial.children[0].offsetLeft;
  const turn = index => dial.scrollTo({ left: index * step(), behavior: still.matches ? "auto" : "smooth" });
  function tried() {
    if (!touched) say("Site.expressionTried");
    touched = true;
  }
  dial.addEventListener("scroll", () => {
    const index = Math.max(0, Math.min(names.length - 1, Math.round(dial.scrollLeft / step())));
    if (index === current) return;
    dial.children[current].setAttribute("aria-pressed", false);
    dial.children[index].setAttribute("aria-pressed", true);
    current = index;
    stage.src = art(`sam-${names[index]}`);
    stage.alt = describe(`sam-${names[index]}`);
    if (!still.matches) stage.animate([{ transform: "scale(0.93) rotate(-2deg)" }, { transform: "scale(1.03)", offset: 0.6 }, {}], { duration: 220 });
  }, { passive: true });
  for (const event of ["pointerdown", "wheel"]) dial.addEventListener(event, tried, { passive: true });

  // The faces are fetched as the section comes near, and the dial turns once by itself to show that it does.
  new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    for (const name of names) new Image().src = art(`sam-${name}`);
  }, { rootMargin: "900px" }).observe(faces);
  new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    setTimeout(() => { if (!touched) turn(names.indexOf("heart_eyes")); }, 500);
  }, { threshold: 0.7 }).observe(faces);
})();
