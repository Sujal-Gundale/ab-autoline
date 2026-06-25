/* ==========================================================================
   AB AUTOLINE - Client-side Functionality
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize dynamic data seed
  seedDefaultData();
  
  // Load gallery
  renderGallery();
  
  // Mobile navigation toggle
  initMobileNav();
  
  // Sticky nav link highlight on scroll
  initActiveScrollLinks();
  
  // FAQ Accordion logic
  initFaqAccordion();
  
  // Hook book buttons from services cards
  initServicesBookingLink();
  
  // Appointment form submission
  initAppointmentForm();

  // Hero text cycler
  initHeroTextCycler();

  // Initialize AI Chatbot Widget
  initAIChatbot();
});

/* ==========================================================================
   Seed Default Data for LocalStorage
   ========================================================================== */
function seedDefaultData() {
  // Seed default appointments if not present
  if (!localStorage.getItem('ab_autoline_appointments')) {
    const mockAppointments = [
      {
        id: 'appt_1',
        name: 'Sujal Gundale',
        phone: '9820012345',
        car: 'Audi A6',
        service: 'Ceramic Coating',
        date: '2026-07-10',
        timestamp: new Date(2026, 5, 24, 11, 30).toISOString(),
        status: 'Pending'
      },
      {
        id: 'appt_2',
        name: 'Karan Malhotra',
        phone: '9819988776',
        car: 'Fortuner Legend',
        service: 'Paint Protection Film (PPF)',
        date: '2026-07-05',
        timestamp: new Date(2026, 5, 25, 9, 15).toISOString(),
        status: 'In Progress'
      },
      {
        id: 'appt_3',
        name: 'Nisha Mehta',
        phone: '9833344455',
        car: 'Mercedes C-Class',
        service: 'Car Detailing',
        date: '2026-06-20',
        timestamp: new Date(2026, 5, 18, 16, 45).toISOString(),
        status: 'Completed'
      }
    ];
    localStorage.setItem('ab_autoline_appointments', JSON.stringify(mockAppointments));
  }

  // Seed default gallery items if not present
  if (!localStorage.getItem('ab_autoline_gallery')) {
    const mockGallery = [
      {
        id: 'gal_1',
        title: 'Paint Restored & PPF Protected',
        image: 'assets/gallery-before-after-1.png',
        isDefault: true
      },
      {
        id: 'gal_2',
        title: 'Full Cabin Leather Restoration',
        image: 'assets/gallery-before-after-2.png',
        isDefault: true
      }
    ];
    localStorage.setItem('ab_autoline_gallery', JSON.stringify(mockGallery));
  }
}

/* ==========================================================================
   Mobile Navigation Menu
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.getElementById('nav-toggle-btn');
  const navMenu = document.getElementById('nav-menu');
  const links = navMenu.querySelectorAll('a');

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      toggleBtn.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu when clicking on a link
    links.forEach(link => {
      link.addEventListener('click', () => {
        toggleBtn.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }
}

/* ==========================================================================
   Highlight Active Navigation link on Scroll
   ========================================================================== */
function initActiveScrollLinks() {
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      
      // Offset navbar height for trigger point
      if (window.scrollY >= (sectionTop - 120)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   FAQ Accordions
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');
      
      // Close all open items
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
      });
      
      // Toggle current item
      if (!isOpen) {
        item.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   Hook Booking Links from Services Cards
   ========================================================================== */
function initServicesBookingLink() {
  const bookingLinks = document.querySelectorAll('.service-action');
  const serviceSelect = document.getElementById('form-service');
  const nameInput = document.getElementById('form-name');

  bookingLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Scroll to Hero form
      const heroSection = document.getElementById('home');
      if (heroSection) {
        heroSection.scrollIntoView({ behavior: 'smooth' });
      }

      // Auto select service
      const serviceName = link.getAttribute('data-service');
      if (serviceSelect && serviceName) {
        serviceSelect.value = serviceName;
      }

      // Focus name input
      if (nameInput) {
        setTimeout(() => {
          nameInput.focus();
        }, 800); // Wait for smooth scroll completion
      }
    });
  });
}

/* ==========================================================================
   Before & After Gallery Renderer
   ========================================================================== */
function renderGallery() {
  const container = document.getElementById('gallery-container');
  if (!container) return;

  const galleryData = JSON.parse(localStorage.getItem('ab_autoline_gallery')) || [];
  
  // Clear container
  container.innerHTML = '';
  
  if (galleryData.length === 0) {
    container.innerHTML = '<div class="empty-state full-width"><p>No gallery images uploaded yet.</p></div>';
    return;
  }

  galleryData.forEach(item => {
    const card = document.createElement('div');
    card.className = 'gallery-card';
    
    card.innerHTML = `
      <div class="gallery-img-wrapper">
        <img src="${item.image}" alt="${item.title}" class="gallery-img" loading="lazy">
      </div>
      <div class="gallery-info">
        <h3>${item.title}</h3>
        <span class="gallery-label">${item.isDefault ? 'Premium transformation' : 'Recent project'}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

/* ==========================================================================
   Appointment Form Submission & Validation
   ========================================================================== */
function initAppointmentForm() {
  const form = document.getElementById('hero-appointment-form');
  const alertModal = document.getElementById('alert-modal');
  const alertCloseBtn = document.getElementById('alert-close-btn');
  const alertTitle = document.getElementById('alert-title');
  const alertMsg = document.getElementById('alert-message');
  const alertIcon = document.getElementById('alert-card-icon');

  // Set min date to today
  const dateInput = document.getElementById('form-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('form-name').value.trim();
      const phone = document.getElementById('form-phone').value.trim();
      const service = document.getElementById('form-service').value;
      const date = document.getElementById('form-date').value;

      // Custom Validation
      if (!name || !phone || !service || !date) {
        showCustomAlert(
          'Incomplete Fields', 
          'Please fill in all fields before submitting your appointment request.', 
          false
        );
        return;
      }

      // Basic phone verification (10 digits check)
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      if (cleanPhone.length < 10) {
        showCustomAlert(
          'Invalid Phone', 
          'Please enter a valid 10-digit phone number.', 
          false
        );
        return;
      }

      // Check date
      const selectedDate = new Date(date);
      const todayDate = new Date();
      todayDate.setHours(0,0,0,0);
      if (selectedDate < todayDate) {
        showCustomAlert(
          'Invalid Date', 
          'Preferred date cannot be in the past.', 
          false
        );
        return;
      }

      // Assemble submission
      const newBooking = {
        id: 'appt_' + Date.now(),
        name: name,
        phone: cleanPhone,
        car: 'N/A',
        service: service,
        date: date,
        timestamp: new Date().toISOString(),
        status: 'Pending'
      };

      // Push to LocalStorage
      const appointments = JSON.parse(localStorage.getItem('ab_autoline_appointments')) || [];
      appointments.push(newBooking);
      localStorage.setItem('ab_autoline_appointments', JSON.stringify(appointments));

      // Open WhatsApp with pre-filled details
      const whatsappText = `Hello AB Autoline, I would like to book an appointment:
• Name: ${name}
• Phone: ${cleanPhone}
• Service: ${service}
• Date: ${date}`;
      const whatsappUrl = `https://wa.me/918262047558?text=${encodeURIComponent(whatsappText)}`;
      window.open(whatsappUrl, '_blank');

      // Show success
      showCustomAlert(
        'Request Submitted!', 
        `Thank you ${name}. Your request for ${service} on ${date} has been stored and sent via WhatsApp. We will call you shortly to confirm.`, 
        true
      );

      // Reset form
      form.reset();
    });
  }

  // Close modal hooks
  if (alertCloseBtn && alertModal) {
    alertCloseBtn.addEventListener('click', () => {
      alertModal.classList.remove('show');
    });

    // Close when clicking outside of card
    alertModal.addEventListener('click', (e) => {
      if (e.target === alertModal) {
        alertModal.classList.remove('show');
      }
    });
  }

  // Helper Alert Function
  function showCustomAlert(title, message, isSuccess) {
    if (!alertModal) return;
    
    alertTitle.innerText = title;
    alertMsg.innerText = message;
    
    if (isSuccess) {
      alertIcon.className = 'alert-icon success';
      alertIcon.innerHTML = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else {
      alertIcon.className = 'alert-icon error';
      alertIcon.innerHTML = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
    }

    alertModal.classList.add('show');
  }
}

/* ==========================================================================
   Hero Section Dynamic Service Text Cycler
   ========================================================================== */
function initHeroTextCycler() {
  const textElement = document.getElementById('hero-dynamic-text');
  if (!textElement) return;

  const services = [
    'Paint Protection Film (PPF)',
    'Ceramic Coating',
    'Car Detailing',
    'Premium Denting & Painting',
    'Car Repair & Maintenance'
  ];
  
  let index = 0;
  
  setInterval(() => {
    // Smooth fade out
    textElement.style.opacity = '0';
    textElement.style.transform = 'translateY(-5px)';
    
    setTimeout(() => {
      index = (index + 1) % services.length;
      textElement.innerText = services[index];
      // Smooth fade in
      textElement.style.opacity = '1';
      textElement.style.transform = 'translateY(0)';
    }, 250); // half of the transition speed
  }, 3500);
}

/* ==========================================================================
   AI Chatbot Assistant
   ========================================================================== */
function initAIChatbot() {
  const widget = document.getElementById('ai-chat-widget');
  const toggleBtn = document.getElementById('ai-chat-toggle');
  const closeBtn = document.getElementById('chat-close-btn');
  const messagesContainer = document.getElementById('chat-messages');
  const inputForm = document.getElementById('chat-input-form');
  const userInput = document.getElementById('chat-user-input');
  const quickOptions = document.getElementById('chat-quick-options');

  if (!widget || !toggleBtn || !closeBtn || !messagesContainer || !inputForm || !userInput || !quickOptions) {
    return;
  }

  let bookingState = 'idle'; // 'idle', 'booking_service', 'booking_name', 'booking_phone', 'booking_date'
  let bookingData = { service: '', name: '', phone: '', date: '' };
  let isWelcomeSent = false;

  // Toggle Chat Widget
  toggleBtn.addEventListener('click', () => {
    widget.classList.toggle('show');
    if (widget.classList.contains('show')) {
      sendWelcomeMessage();
    }
  });

  // Close Chat Widget
  closeBtn.addEventListener('click', () => {
    widget.classList.remove('show');
  });

  // Auto-Popup on first load after 3 seconds
  if (!sessionStorage.getItem('ab_chat_auto_popped')) {
    setTimeout(() => {
      if (!widget.classList.contains('show') && !sessionStorage.getItem('ab_chat_interacted')) {
        widget.classList.add('show');
        sendWelcomeMessage();
        sessionStorage.setItem('ab_chat_auto_popped', 'true');
      }
    }, 3000);
  }

  // Handle Form Input Submission
  inputForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    // Mark that the user has interacted so we don't auto-pop again
    sessionStorage.setItem('ab_chat_interacted', 'true');

    // Add User Message
    addUserMessage(text);
    userInput.value = '';

    // Process Message
    processUserMessage(text);
  });

  // Handle Quick Options Clicks
  quickOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('.chat-opt-btn');
    if (!btn) return;

    sessionStorage.setItem('ab_chat_interacted', 'true');
    const action = btn.getAttribute('data-action');
    const text = btn.innerText;

    addUserMessage(text);
    handleQuickOption(action);
  });

  // Helper to add User Message to chat window
  function addUserMessage(text) {
    const msg = document.createElement('div');
    msg.className = 'chat-msg user';
    msg.textContent = text;
    messagesContainer.appendChild(msg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Helper to add Bot Message to chat window with optional typing simulation
  function addBotMessage(text, isHtml = false, delay = 600, options = null) {
    showTypingIndicator();

    setTimeout(() => {
      removeTypingIndicator();

      const msg = document.createElement('div');
      msg.className = 'chat-msg bot';
      if (isHtml) {
        msg.innerHTML = text;
      } else {
        msg.textContent = text;
      }
      messagesContainer.appendChild(msg);

      if (options && options.length > 0) {
        const optContainer = document.createElement('div');
        optContainer.className = 'chat-msg bot-options';
        options.forEach(opt => {
          const btn = document.createElement('button');
          btn.className = 'chat-opt-btn';
          btn.textContent = opt.text;
          btn.addEventListener('click', () => {
            addUserMessage(opt.text);
            if (opt.action) {
              handleQuickOption(opt.action);
            } else if (opt.value) {
              processUserMessage(opt.value);
            } else {
              processUserMessage(opt.text);
            }
          });
          optContainer.appendChild(btn);
        });
        messagesContainer.appendChild(optContainer);
      }

      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, delay);
  }

  function showTypingIndicator() {
    removeTypingIndicator(); // clear existing
    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.id = 'chat-typing-indicator';
    indicator.innerHTML = `<span></span><span></span><span></span>`;
    messagesContainer.appendChild(indicator);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById('chat-typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  // Send Initial Welcome Message
  function sendWelcomeMessage() {
    if (isWelcomeSent) return;
    isWelcomeSent = true;
    
    addBotMessage("Hi! Welcome to AB Autoline. 👋 I'm your AI detailing assistant. How can I help you today?", false, 400);
  }

  // Handle Quick Option clicks from the bottom bar
  function handleQuickOption(action) {
    if (action === 'book') {
      startBookingFlow();
    } else if (action === 'ppf') {
      addBotMessage(
        "🛡️ **Paint Protection Film (PPF)** is an ultra-durable, self-healing TPU layer applied to your vehicle's paint. It protects against rock chips, scratches, road debris, and swirl marks. We offer premium TPU packages with a 5-10 year warranty.",
        true,
        500,
        [
          { text: "📅 Book PPF Appointment", action: "book_ppf" },
          { text: "✨ Ceramic Coating", action: "ceramic" },
          { text: "📍 Location", action: "location" }
        ]
      );
    } else if (action === 'ceramic') {
      addBotMessage(
        "✨ **Ceramic Coating** is a liquid silica polymer that bonds chemically to your vehicle's paint. It forms a super hydrophobic protective shield that repels dust and water, provides an intense showroom shine, and lasts for years.",
        true,
        500,
        [
          { text: "📅 Book Ceramic Coating", action: "book_ceramic" },
          { text: "🛡️ PPF Info", action: "ppf" },
          { text: "📍 Location", action: "location" }
        ]
      );
    } else if (action === 'location') {
      addBotMessage(
        "📍 **AB Autoline Detailing Studio** is located at:\n**Nagar road, opp. to Eicher workshop & Parellel, opp. to Newaskar HP Pump, Wagholi, Pune, Maharashtra 412207**.\n\n🕒 **Hours:** Mon-Sat, 9:30 AM - 8:30 PM (Closed Sundays).\n\nYou can also click the floating WhatsApp button to chat with our staff directly for directions!",
        true,
        500,
        [
          { text: "📅 Book Appointment", action: "book" },
          { text: "📞 Contact Us", value: "contact" }
        ]
      );
    } else if (action === 'book_ppf') {
      bookingData.service = "Paint Protection Film (PPF)";
      bookingState = 'booking_name';
      addBotMessage("Awesome choice! Let's get your **Paint Protection Film (PPF)** appointment scheduled. May I know your full name?", true);
      quickOptions.style.display = 'none';
    } else if (action === 'book_ceramic') {
      bookingData.service = "Ceramic Coating";
      bookingState = 'booking_name';
      addBotMessage("Awesome choice! Let's get your **Ceramic Coating** appointment scheduled. May I know your full name?", true);
      quickOptions.style.display = 'none';
    }
  }

  // Start step-by-step Booking Flow
  function startBookingFlow() {
    bookingState = 'booking_service';
    bookingData = { service: '', name: '', phone: '', date: '' };
    
    // Hide standard quick options during booking flow to avoid clutter
    quickOptions.style.display = 'none';

    addBotMessage(
      "Let's schedule your appointment! 📅\nFirst, please select the service you would like to book:",
      false,
      500,
      [
        { text: "🛡️ Paint Protection Film (PPF)", value: "Paint Protection Film (PPF)" },
        { text: "✨ Ceramic Coating", value: "Ceramic Coating" },
        { text: "🚗 Full Car Detailing", value: "Car Detailing" },
        { text: "🔨 Denting & Painting", value: "Premium Denting & Painting" },
        { text: "🔧 General Service", value: "Car Repair & Maintenance" }
      ]
    );
  }

  // Handle Freeform Text Input / States
  function processUserMessage(text) {
    const cleanText = text.toLowerCase().trim();

    // Check states first
    if (bookingState === 'booking_service') {
      // Find matching service from standard options
      const services = [
        "Paint Protection Film (PPF)",
        "Ceramic Coating",
        "Car Detailing",
        "Premium Denting & Painting",
        "Car Repair & Maintenance"
      ];
      
      let matchedService = services.find(s => cleanText.includes(s.toLowerCase()) || s.toLowerCase().includes(cleanText));
      
      if (!matchedService) {
        // Fallback or accept user input directly
        matchedService = text;
      }

      bookingData.service = matchedService;
      bookingState = 'booking_name';
      addBotMessage(`Selected service: **${matchedService}**.\nNow, please tell me your full name to register the booking.`, true, 500);
      return;
    }

    if (bookingState === 'booking_name') {
      bookingData.name = text;
      bookingState = 'booking_phone';
      addBotMessage(`Thank you, ${text}! What is your 10-digit mobile number so we can reach you to confirm?`, false, 500);
      return;
    }

    if (bookingState === 'booking_phone') {
      const cleanPhone = text.replace(/[^0-9]/g, '');
      if (cleanPhone.length < 10) {
        addBotMessage("Oops, that doesn't look like a valid phone number. Please enter a 10-digit mobile number:", false, 500);
        return;
      }
      bookingData.phone = cleanPhone;
      bookingState = 'booking_date';
      
      // Inject date selector directly inside chat messages container
      const today = new Date().toISOString().split('T')[0];
      const dateSelectorHtml = `
        Please select your preferred date:
        <div style="margin-top: 8px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
          <input type="date" id="chat-date-picker" min="${today}" style="padding: 6px 10px; border: 1px solid var(--border-dark); border-radius: var(--radius-md); font-family: inherit; font-size: 0.85rem; color: var(--text-primary); background: var(--bg-primary);">
          <button id="chat-date-btn" class="chat-opt-btn" style="border-color: var(--accent-primary); color: var(--text-white); background-color: var(--accent-primary); padding: 7px 14px;">Confirm Date</button>
        </div>
      `;

      addBotMessage(dateSelectorHtml, true, 500);

      // We need to attach event listener to the dynamically created date button
      setTimeout(() => {
        const dateBtn = document.getElementById('chat-date-btn');
        const datePicker = document.getElementById('chat-date-picker');
        if (dateBtn && datePicker) {
          dateBtn.addEventListener('click', () => {
            const selectedDate = datePicker.value;
            if (!selectedDate) {
              addBotMessage("Please select a valid date from the date picker:", false, 300);
              return;
            }
            addUserMessage(selectedDate);
            submitBooking(selectedDate);
          });
        }
      }, 700);

      return;
    }

    if (bookingState === 'booking_date') {
      // If user typed a date instead of using date picker
      submitBooking(text);
      return;
    }

    // Default Q&A Keyword Parser (idle state)
    // 1. Booking intent
    if (cleanText.includes('book') || cleanText.includes('appointment') || cleanText.includes('schedule') || cleanText.includes('reserve')) {
      startBookingFlow();
      return;
    }

    // 2. PPF Info
    if (cleanText.includes('ppf') || cleanText.includes('paint protection') || cleanText.includes('film') || cleanText.includes('tpu')) {
      handleQuickOption('ppf');
      return;
    }

    // 3. Ceramic Coating Info
    if (cleanText.includes('ceramic') || cleanText.includes('coating') || cleanText.includes('glass coating') || cleanText.includes('graphene')) {
      handleQuickOption('ceramic');
      return;
    }

    // 4. Detailing Info
    if (cleanText.includes('detail') || cleanText.includes('clean') || cleanText.includes('polish') || cleanText.includes('interior')) {
      addBotMessage(
        "🚗 Our **Car Detailing** packages restore your car to absolute showroom shine! We offer steam cleaning, paint correction, leather rejuvenation, and deep engine bay cleaning. Would you like to book a detailing package?",
        true,
        500,
        [
          { text: "📅 Book Detailing", value: "Car Detailing" },
          { text: "Main Menu", action: "menu" }
        ]
      );
      return;
    }

    // 5. Price / Cost
    if (cleanText.includes('price') || cleanText.includes('cost') || cleanText.includes('charge') || cleanText.includes('much') || cleanText.includes('rate') || cleanText.includes('tariff')) {
      addBotMessage(
        "💰 Detailing starts from ₹5,500. Ceramic Coating starts from ₹15,000. Premium TPU Paint Protection Film (PPF) starts from ₹45,000. All prices vary based on vehicle size.\n\nWould you like to book an appointment for a free inspection & custom quote?",
        true,
        500,
        [
          { text: "📅 Book Appointment", action: "book" },
          { text: "📞 Contact Us", value: "contact" }
        ]
      );
      return;
    }

    // 6. Location / Hours
    if (cleanText.includes('location') || cleanText.includes('address') || cleanText.includes('where') || cleanText.includes('map') || cleanText.includes('directions') || cleanText.includes('pune')) {
      handleQuickOption('location');
      return;
    }

    // 7. Contact / Phone
    if (cleanText.includes('contact') || cleanText.includes('phone') || cleanText.includes('call') || cleanText.includes('whatsapp') || cleanText.includes('number')) {
      addBotMessage(
        "📞 You can reach our team directly at **+91 82620 47558** for instant bookings or questions. You can also tap the floating WhatsApp button at the bottom right corner of the screen!",
        true,
        500,
        [
          { text: "📅 Book Appointment", action: "book" },
          { text: "Main Menu", action: "menu" }
        ]
      );
      return;
    }

    if (cleanText.includes('hour') || cleanText.includes('open') || cleanText.includes('time') || cleanText.includes('sunday') || cleanText.includes('saturday')) {
      addBotMessage(
        "🕒 We are open **Monday to Saturday from 9:30 AM to 8:30 PM**. We are closed on Sundays. Would you like to schedule a visit?",
        true,
        500,
        [
          { text: "📅 Book Appointment", action: "book" },
          { text: "Main Menu", action: "menu" }
        ]
      );
      return;
    }

    // 8. Greetings
    if (cleanText.includes('hi') || cleanText.includes('hello') || cleanText.includes('hey') || cleanText.includes('greetings') || cleanText.includes('good morning') || cleanText.includes('good afternoon')) {
      addBotMessage("Hello! I am your virtual assistant. How can I help you today? Ask about PPF, Ceramic Coating, pricing, location, or say 'book' to schedule an appointment!", false, 500);
      return;
    }

    // 9. Thanks
    if (cleanText.includes('thank') || cleanText.includes('thanks') || cleanText.includes('perfect') || cleanText.includes('ok') || cleanText.includes('cool') || cleanText.includes('awesome')) {
      addBotMessage("You're very welcome! If you need anything else, just type it. Have a fantastic day! 🌟", false, 500);
      return;
    }

    // 10. Main Menu Intent
    if (cleanText === 'menu' || cleanText.includes('main menu')) {
      bookingState = 'idle';
      quickOptions.style.display = 'flex';
      addBotMessage("Sure, what would you like to explore? Select an option below or ask me a question:", false, 500);
      return;
    }

    // Fallback
    addBotMessage(
      "I'm sorry, I didn't quite get that. 😅 You can ask about our services (PPF, Ceramic Coating, Detailing), pricing, studio hours, location, or type 'book' to schedule an appointment directly.",
      false,
      500,
      [
        { text: "📅 Book Appointment", action: "book" },
        { text: "🏠 Main Menu", action: "menu" }
      ]
    );
  }

  // Submit appointment to LocalStorage
  function submitBooking(selectedDate) {
    // Validate date is not in past
    const selDate = new Date(selectedDate);
    const todayDate = new Date();
    todayDate.setHours(0,0,0,0);

    if (isNaN(selDate.getTime())) {
      addBotMessage("Please enter a valid date (e.g., YYYY-MM-DD) or select a date using the picker:", false, 300);
      // Re-trigger date selector
      bookingState = 'booking_phone';
      processUserMessage(bookingData.phone);
      return;
    }

    if (selDate < todayDate) {
      addBotMessage("Preferred date cannot be in the past. Please select a valid date:", false, 300);
      // Re-trigger date selector if date typed/entered is invalid
      bookingState = 'booking_phone'; // fallback so the state machine can prompt again
      processUserMessage(bookingData.phone); // run phone process again to recreate date selector
      return;
    }

    bookingData.date = selectedDate;

    // Build booking object
    const newBooking = {
      id: 'appt_' + Date.now(),
      name: bookingData.name,
      phone: bookingData.phone,
      car: 'N/A',
      service: bookingData.service,
      date: bookingData.date,
      timestamp: new Date().toISOString(),
      status: 'Pending'
    };

    // Save to LocalStorage
    const appointments = JSON.parse(localStorage.getItem('ab_autoline_appointments')) || [];
    appointments.push(newBooking);
    localStorage.setItem('ab_autoline_appointments', JSON.stringify(appointments));

    // Reset state
    bookingState = 'idle';

    // Show booking confirmation success message
    const successMsg = `
      🎉 **Appointment Booked Successfully!**<br><br>
      Here are your appointment details:<br>
      • **Service:** ${newBooking.service}<br>
      • **Name:** ${newBooking.name}<br>
      • **Phone:** ${newBooking.phone}<br>
      • **Preferred Date:** ${newBooking.date}<br><br>
      Our representative will call you shortly at **${newBooking.phone}** to finalize details. Thank you!
    `;
    addBotMessage(successMsg, true, 800);

    // Restore standard quick options panel
    setTimeout(() => {
      quickOptions.style.display = 'flex';
    }, 1500);

    // Fire storage update event for other windows/tabs
    window.dispatchEvent(new Event('storage'));
  }
}
