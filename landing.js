// The two things to try on the landing page: the expressions, and a conversation to send stickers in. Everything is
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
    Sam: ["sam-original", "sam-shocked", "sam-pleading", "sam-wink", "sam-crying", "sam-grimace", "sam-zany", "sam-skeptical"],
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
          make("img", { src: "art/preview.jpg", alt: "", width: 1200, height: 630 }), make("span", {}, "Install Blep", make("small", { textContent: "testflight.apple.com" })));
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
  thread.scrollTop = thread.scrollHeight;

  // MARK: The expressions

  const faces = document.getElementById("faces"), face = faces.querySelector(".face"), dial = faces.querySelector(".dial");
  const names = ["laughing", "crying", "shocked", "heart_eyes"];
  let touched = false;
  function wear(name) {
    for (const button of dial.children) button.setAttribute("aria-pressed", button.dataset.name === name);
    const src = art(`sam-${name}`);
    if (face.getAttribute("src") === src) return;
    face.src = src;
    face.alt = describe(`sam-${name}`);
    if (!still.matches) face.animate([{ transform: "scale(0.9) rotate(-3deg)" }, { transform: "scale(1.05)", offset: 0.6 }, {}], { duration: 220 });
  }
  dial.replaceChildren(...names.map(name => {
    const button = make("button", { type: "button", textContent: reactions[name][0] });
    button.dataset.name = name;
    button.setAttribute("aria-label", nameOf(name).replace("_", " "));
    button.onclick = () => {
      if (!touched) say("Site.expressionTried");
      touched = true;
      wear(name);
    };
    return button;
  }));
  wear("heart_eyes");
  // Once around by itself, to show that it does, back to where it was.
  if (!still.matches) {
    Promise.all(names.map(name => Object.assign(new Image(), { src: art(`sam-${name}`) }).decode())).then(() =>
      names.forEach((name, index) => setTimeout(() => { if (!touched) wear(name); }, 900 * (index + 1))), () => {});
  }

  // MARK: The header's button

  const header = document.querySelector("header"), headerButton = header.querySelector(".button");
  const buttons = document.querySelectorAll('[data-get="top"], [data-get="bottom"]'), seen = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) seen[entry.isIntersecting ? "add" : "delete"](entry.target);
    headerButton.inert = seen.size > 0;
  }, { rootMargin: "-48px 0px 0px" });
  for (const button of buttons) observer.observe(button);
  const place = () => header.classList.toggle("away", scrollY > 6);
  addEventListener("scroll", place, { passive: true });
  place();
})();
