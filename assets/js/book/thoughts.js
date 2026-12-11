export const THOUGHTS = Object.freeze([
  "Why am I living on autopilot?",
  "Who am I, really?",
  "Why am I doing this again?",
  "Why is silence so difficult for me?",
  "How do I escape the endless news cycle?",
  "Who is thinking inside me?",
  "Why do I react so strongly?",
  "Where is the line between me and my role?",
  "Why am I stuck in an old hurt?",
  "What does it mean to be myself?",
  "Why am I afraid of being alone?",
  "How can I learn to let go of the past?",
  "Why do I ignore my body?",
  "What can I do with anxious thoughts?",
  "Where does my energy go?",
  "Why does memory distort what happened?",
  "Who controls my emotions?",
  "Why do I procrastinate?",
  "How do I stop following other people's scripts?",
  "Why am I always on my phone?",
  "Where can I find inner stability?",
  "Why do the same relationships keep repeating?",
  "What is free will?",
  "How can I care for myself without guilt?",
  "Why do I feel empty?",
  "How can I learn to hear my inner voice?",
  "Who is speaking inside me when I think?",
  "Why do I get irritated so easily?",
  "What is social media doing to me?",
  "Why do I forget important moments?",
  "Why am I afraid to change things?",
  "How do I stop comparing myself to others?",
  "What is self-love?",
  "Why can't I fall asleep?",
  "How do I handle emotions at work?",
  "Why do my thoughts stop me from relaxing?",
  "Where do my desires go?",
  "Why do I find it hard to listen to others?",
  "How do I cope with loss?",
  "Why can't I feel joy?",
  "Where are my boundaries?",
  "How do I quiet my inner critic?",
  "Why am I bored?",
  "What is happiness?",
  "Who am I without social media?",
  "Why does the past keep coming back?",
  "How do I stop depending on other people's opinions?",
  "Why is my mind always busy?",
  "How can I learn to notice the good?",
  "Why am I always tired?",
  "What do my emotions tell me?",
  "How do I understand my values?",
  "Why do I avoid difficult topics?",
  "What happens to me while I sleep?",
  "Why do I judge myself?",
  "How do I stop arguing with reality?",
  "Where does control end?",
  "What does silence give me?",
  "Why does fear hold me back?",
  "How do I recognise my patterns?",
  "Why do I worry about the future?",
  "Who am I when no one is watching?",
  "How do I take a step forward?"
]);

export function startThoughts({
  container,
  items = THOUGHTS,
  count = 36,
  windowRef = globalThis.window,
  documentRef = globalThis.document
} = {}) {
  const noAnimation = !container || !windowRef || !documentRef || items.length === 0;
  const reduceMotion = windowRef?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isMobile = windowRef?.innerWidth < 768;

  if (noAnimation || reduceMotion || isMobile) return () => {};

  const thoughtElements = Array.from({ length: count }, () => {
    const thought = documentRef.createElement('span');
    thought.className = 'thought';
    thought.textContent = items[Math.floor(Math.random() * items.length)];
    thought.style.fontSize = `${12 + Math.random() * 16}px`;
    thought.dataset.speed = (0.15 + Math.random() * 0.55).toFixed(3);
    thought.style.left = `${(Math.random() * 100).toFixed(2)}%`;
    thought.style.top = `${(Math.random() * 100).toFixed(2)}%`;
    container.appendChild(thought);
    return thought;
  });

  let animationFrameId = 0;

  const animate = () => {
    thoughtElements.forEach(thought => {
      let top = parseFloat(thought.style.top) - parseFloat(thought.dataset.speed);

      if (top < -10) {
        top = 110;
        thought.style.left = `${(Math.random() * 100).toFixed(2)}%`;
        thought.textContent = items[Math.floor(Math.random() * items.length)];
      }

      thought.style.top = `${top}%`;
    });

    animationFrameId = windowRef.requestAnimationFrame(animate);
  };

  animationFrameId = windowRef.requestAnimationFrame(animate);

  return () => {
    windowRef.cancelAnimationFrame(animationFrameId);
    thoughtElements.forEach(thought => thought.remove());
  };
}


