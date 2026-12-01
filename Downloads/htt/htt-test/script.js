const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open'); menuToggle.setAttribute('aria-expanded','false'); document.body.style.overflow='';
}));

// Reveal content as it enters the viewport, with a reduced-motion fallback.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealItems.forEach(item => observer.observe(item));
} else revealItems.forEach(item => item.classList.add('visible'));

// Portfolio category filters.
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const filter = button.dataset.filter;
  document.querySelectorAll('.project').forEach(project => {
    project.classList.toggle('hidden', filter !== 'all' && project.dataset.category !== filter);
  });
}));

// Project detail modal content.
const projects = [
  {title:'The Still House',category:'RESIDENTIAL · 2025',location:'Jubilee Hills, Hyderabad',scope:'3,200 sq. ft. · Full-service interior',materials:'Limewash, oak, hand-finished brass and natural linen',description:'A calm, tactile family home shaped around slow mornings, shared meals and the quiet beauty of natural materials.',image:'https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=1400&q=88'},
  {title:'Serein House',category:'HOSPITALITY · 2024',location:'Jubilee Hills, Hyderabad',scope:'Boutique stay · 8 suites and shared spaces',materials:'Laterite, cane, local timber and textured plaster',description:'A restorative retreat where the landscape sets the pace and every room opens a conversation with its surroundings.',image:'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=88'},
  {title:'Form & Field',category:'COMMERCIAL · 2024',location:'Financial District, Hyderabad',scope:'5,000 sq. ft. · Workplace strategy and interiors',materials:'Reclaimed wood, acoustic felt, terrazzo and glass',description:'A flexible creative workplace designed to support focus, collaboration and a more human rhythm of work.',image:'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=88'},
  {title:'The Courtyard Home',category:'RESIDENTIAL · 2023',location:'Banjara Hills, Hyderabad',scope:'4,100 sq. ft. · Renovation and interiors',materials:'Kota stone, teak, woven textures and planted courtyards',description:'An inward-looking home that brings daylight, greenery and the rituals of outdoor living into the centre of family life.',image:'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1400&q=88'},
  {title:'Nila Café',category:'HOSPITALITY · 2023',location:'Banjara Hills, Hyderabad',scope:'1,800 sq. ft. · Concept and fit-out',materials:'Rattan, warm oak, handmade tile and patinated metal',description:'A neighbourhood café with an easy, welcoming character — made for lingering conversations and everyday rituals.',image:'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1400&q=88'},
  {title:'A Quiet Chapter',category:'RESIDENTIAL · 2022',location:'Kondapur, Hyderabad',scope:'2,600 sq. ft. · Full-service interior',materials:'Travertine, walnut, brushed bronze and wool',description:'A refined apartment that finds richness in restraint, with sculptural lighting and carefully layered natural finishes.',image:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=88'}
];
const modal = document.getElementById('project-modal');
function openProject(index) {
  const p = projects[index];
  document.getElementById('modal-image').src = p.image;
  document.getElementById('modal-image').alt = `${p.title} interior`;
  document.getElementById('modal-category').textContent = p.category;
  document.getElementById('modal-title').textContent = p.title;
  document.getElementById('modal-description').textContent = p.description;
  document.getElementById('modal-location').textContent = p.location;
  document.getElementById('modal-scope').textContent = p.scope;
  document.getElementById('modal-materials').textContent = p.materials;
  modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
  modal.querySelector('.modal-close').focus();
}
function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
document.querySelectorAll('.project-open').forEach(button => button.addEventListener('click', () => openProject(Number(button.closest('.project').dataset.project))));
modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

// Testimonial slider.
const testimonials = [
  {quote:'They understood not just how we wanted our home to look, but how we wanted it to feel. Every corner has a sense of calm and purpose.',author:'ANANYA & RAHUL',project:'THE STILL HOUSE · RESIDENTIAL'},
  {quote:'The team brought so much clarity to a process that once felt overwhelming. The result feels effortless, warm and completely ours.',author:'MEERA S.',project:'THE COURTYARD HOME · RESIDENTIAL'},
  {quote:'From the first sketch to opening day, every detail was considered. Our guests notice the atmosphere before they notice anything else.',author:'ARJUN K.',project:'NILA CAFÉ · HOSPITALITY'}
];
let quoteIndex = 0;
function showQuote() {
  const q = testimonials[quoteIndex];
  document.getElementById('quote-text').textContent = q.quote;
  document.getElementById('quote-author').textContent = q.author;
  document.getElementById('quote-project').textContent = q.project;
  document.getElementById('quote-count').textContent = `0${quoteIndex+1} / 03`;
}
document.getElementById('quote-prev').addEventListener('click', () => { quoteIndex=(quoteIndex+2)%3; showQuote(); });
document.getElementById('quote-next').addEventListener('click', () => { quoteIndex=(quoteIndex+1)%3; showQuote(); });

// Demo enquiry handling: validate locally and show clear feedback.
// Connect this form to your CRM/API before publishing to receive submissions.
document.getElementById('inquiry-form').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.currentTarget;
  if (!form.reportValidity()) return;
  document.getElementById('form-feedback').textContent = 'Thank you — your enquiry is ready. Connect this form to your email or CRM endpoint to receive it.';
  form.reset();
});
document.getElementById('newsletter-form').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('newsletter-email');
  if (!email.reportValidity()) return;
  document.getElementById('newsletter-feedback').textContent = 'Thank you for joining our design notes.';
  email.value = '';
});
