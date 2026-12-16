import React from 'react';

export default function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/256765458906"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#20ce41] hover:bg-[#1ab338] text-white shadow-xl flex items-center justify-center transition-transform hover:scale-110"
    >
      <i className="fa-brands fa-whatsapp text-3xl" />
    </a>
  );
}
