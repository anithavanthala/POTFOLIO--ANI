const header = document.querySelector('body > header')
const menuButton = document.getElementById('menu-toggle')
const navigation = document.getElementById('primary-navigation')
const themeButton = document.getElementById('theme-toggle')
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
).matches

// Opens or closes the mobile navigation and keeps its accessibility state in sync.
function setMenuOpen(isOpen) {
  header.classList.toggle('menu-open', isOpen)
  navigation.classList.toggle('is-open', isOpen)
  menuButton.setAttribute('aria-expanded', String(isOpen))
  menuButton.setAttribute(
    'aria-label',
    isOpen ? 'Close navigation menu' : 'Open navigation menu',
  )
}

// Toggles the mobile navigation when its menu button is activated.
function handleMenuButtonClick() {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true'
  setMenuOpen(!isOpen)
}

// Closes the mobile navigation when the visitor presses Escape.
function handleEscapeKey(event) {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false)
    menuButton.focus()
  }
}

// Closes the mobile navigation when the viewport becomes desktop-sized.
function handleViewportChange() {
  if (window.innerWidth >= 768) {
    setMenuOpen(false)
  }
}

// Reads the saved theme, falling back to dark mode if storage is unavailable.
function getSavedTheme() {
  try {
    const savedTheme = window.localStorage.getItem('portfolio-theme')
    return savedTheme === 'light' ? 'light' : 'dark'
  } catch (error) {
    console.warn('Could not read the saved theme from localStorage.', error)
    return 'dark'
  }
}

// Applies a theme to the page and saves it for the next visit.
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'))
  themeButton.setAttribute(
    'aria-label',
    `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`,
  )
  themeButton.querySelector('.theme-icon').textContent = theme === 'dark' ? '☀' : '☾'
  themeButton.querySelector('.theme-label').textContent = theme === 'dark' ? 'Light' : 'Dark'

  try {
    window.localStorage.setItem('portfolio-theme', theme)
  } catch (error) {
    console.warn('Could not save the theme to localStorage.', error)
  }
}

// Switches between light and dark themes when the theme button is clicked.
function handleThemeButtonClick() {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  applyTheme(nextTheme)
}

// Smoothly scrolls to same-page links and closes the mobile menu after navigation.
function handleSmoothScroll(event) {
  const clickedElement = event.target instanceof Element ? event.target : null

  if (!clickedElement) {
    return
  }

  const link = clickedElement.closest('a[href^="#"]')

  if (!link) {
    return
  }

  const targetId = link.getAttribute('href').slice(1)
  const target = document.getElementById(targetId)

  if (!target) {
    return
  }

  event.preventDefault()
  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  })

  if (header.contains(link)) {
    setMenuOpen(false)
  }
}

// Marks the navigation link that points to the section nearest the top of the page.
function updateActiveNavLink() {
  const sections = document.querySelectorAll('main section[id]')
  const navLinks = navigation.querySelectorAll('a[href^="#"]')
  let activeSectionId = 'home'

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) {
      activeSectionId = section.id
    }
  }

  for (const link of navLinks) {
    const isActive = link.getAttribute('href') === `#${activeSectionId}`
    link.classList.toggle('is-active', isActive)

    if (isActive) {
      link.setAttribute('aria-current', 'location')
    } else {
      link.removeAttribute('aria-current')
    }
  }
}

// Adds the visible class when a section enters the viewport.
function handleRevealEntries(entries, observer) {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    }
  }
}

// Starts fade-in effects when supported and leaves content visible otherwise.
function setupScrollReveal() {
  const revealElements = document.querySelectorAll('[data-reveal]')

  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    for (const element of revealElements) {
      element.classList.add('is-visible')
    }

    return
  }

  document.body.classList.add('reveal-ready')
  const revealObserver = new IntersectionObserver(handleRevealEntries, {
    threshold: 0.12,
    rootMargin: '0px 0px -24px 0px',
  })

  for (const element of revealElements) {
    revealObserver.observe(element)
  }
}

// Types and erases the two role phrases unless reduced motion is requested.
function startTypingAnimation() {
  const typingElement = document.getElementById('typing-text')
  const phrases = ['Full-Stack Developer', 'MERN Developer']

  if (!typingElement || prefersReducedMotion) {
    return
  }

  let phraseIndex = 0
  let characterIndex = phrases[0].length
  let isDeleting = true

  // Types the next character or erases the current phrase, then schedules itself.
  function typeNextCharacter() {
    if (isDeleting) {
      characterIndex -= 1
      typingElement.textContent = phrases[phraseIndex].slice(0, characterIndex)

      if (characterIndex === 0) {
        isDeleting = false
        phraseIndex = (phraseIndex + 1) % phrases.length
      }

      window.setTimeout(typeNextCharacter, isDeleting ? 55 : 300)
      return
    }

    const currentPhrase = phrases[phraseIndex]
    characterIndex += 1
    typingElement.textContent = currentPhrase.slice(0, characterIndex)

    if (characterIndex === currentPhrase.length) {
      isDeleting = true
      window.setTimeout(typeNextCharacter, 1500)
      return
    }

    window.setTimeout(typeNextCharacter, 85)
  }

  window.setTimeout(typeNextCharacter, 1400)
}

// Returns a clear validation message for one contact form field.
function getFieldError(field) {
  const value = field.value.trim()

  if (!value) {
    return field.name === 'name'
      ? 'Please enter your name.'
      : field.name === 'email'
        ? 'Please enter your email address.'
        : 'Please enter a message.'
  }

  if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Please enter a valid email address.'
  }

  return ''
}

// Shows or clears a field error and exposes its state to assistive technology.
function setFieldError(field, message) {
  const errorElement = document.getElementById(`contact-${field.name}-error`)
  field.setAttribute('aria-invalid', String(Boolean(message)))
  errorElement.textContent = message
}

// Rechecks the edited field and clears the form status while the visitor types.
function handleContactInput(event) {
  const field = event.target

  if (field.matches('input, textarea')) {
    setFieldError(field, getFieldError(field))
    document.getElementById('form-status').textContent = ''
  }
}

// Validates the contact form and reports that delivery needs an email service.
function handleContactSubmit(event) {
  event.preventDefault()

  const form = event.currentTarget
  const fields = form.querySelectorAll('input, textarea')
  const status = document.getElementById('form-status')
  let firstInvalidField = null

  for (const field of fields) {
    const error = getFieldError(field)
    setFieldError(field, error)

    if (error && !firstInvalidField) {
      firstInvalidField = field
    }
  }

  if (firstInvalidField) {
    status.textContent = 'Please fix the highlighted fields and try again.'
    firstInvalidField.focus()
    return
  }

  status.textContent =
    'Your message is valid. Connect a form service to enable delivery.'
}

// Initializes saved theme, page interactions, animations, and form validation.
function initializePortfolio() {
  applyTheme(getSavedTheme())
  updateActiveNavLink()
  setupScrollReveal()
  startTypingAnimation()

  menuButton.addEventListener('click', handleMenuButtonClick)
  themeButton.addEventListener('click', handleThemeButtonClick)
  document.addEventListener('click', handleSmoothScroll)
  document.addEventListener('keydown', handleEscapeKey)
  window.addEventListener('resize', handleViewportChange)
  window.addEventListener('scroll', updateActiveNavLink, { passive: true })

  const contactForm = document.getElementById('contact-form')
  contactForm.addEventListener('input', handleContactInput)
  contactForm.addEventListener('submit', handleContactSubmit)
}

initializePortfolio()
