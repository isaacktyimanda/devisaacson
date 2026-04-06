/**
 * ============================================
 * PORTFÓLIO - MAIN SCRIPT
 * ============================================
 * Script principal para interatividade do site
 * Inclui: Menu mobile, scroll animations, back-to-top
 */

// ============================================
// CONSTANTES E CONFIGURAÇÕES
// ============================================

const CONFIG = {
    SCROLL_THRESHOLD: 300,
    INTERSECTION_THRESHOLD: 0.1,
    DEBOUNCE_DELAY: 150,
    ANIMATION_CLASS: 'show-on',
    HIDDEN_CLASS: 'hidden-off',
};

const SELECTORS = {
    menuIcon: '.menu-mobile-icon',
    navMenu: '.menu-desktop',
    navLinks: '.menu-desktop a',
    backToTop: '#backToTop',
    hiddenElements: '.hidden-off',
    filterButtons: '.filter-btn',
    portfolioCards: '.portfolio-card',
};

// ============================================
// UTILITÁRIOS
// ============================================

/**
 * Função debounce para otimizar eventos de scroll
 * @param {Function} func - Função a ser executada
 * @param {Number} delay - Delay em ms
 * @returns {Function} - Função debounced
 */
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

/**
 * Valida se um elemento existe no DOM
 * @param {HTMLElement} element - Elemento a validar
 * @param {String} context - Contexto para mensagem de erro
 * @returns {Boolean}
 */
function validateElement(element, context = '') {
    if (!element) {
        console.warn(`Elemento não encontrado: ${context}`);
        return false;
    }
    return true;
}

// ============================================
// MENU MOBILE
// ============================================

const initMobileMenu = () => {
    const menuIcon = document.querySelector(SELECTORS.menuIcon);
    const navMenu = document.querySelector(SELECTORS.navMenu);
    const navLinks = document.querySelectorAll(SELECTORS.navLinks);

    if (!validateElement(menuIcon, 'Menu Icon') || !validateElement(navMenu, 'Nav Menu')) {
        return;
    }

    /**
     * Toggle do menu mobile
     */
    menuIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        menuIcon.classList.toggle('open');
        
        const isOpen = navMenu.classList.contains('active');
        document.body.classList.toggle('menu-open', isOpen);
        menuIcon.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    /**
     * Fechar menu ao clicar em um link (melhor UX para mobile)
     */
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuIcon.classList.remove('open');
            document.body.classList.remove('menu-open');
            menuIcon.setAttribute('aria-expanded', 'false');
        });
    });

    /**
     * Fechar menu ao clicar fora dele
     */
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !menuIcon.contains(e.target)) {
            navMenu.classList.remove('active');
            menuIcon.classList.remove('open');
            document.body.classList.remove('menu-open');
            menuIcon.setAttribute('aria-expanded', 'false');
        }
    });
};

// ============================================
// SCROLL ANIMATIONS COM INTERSECTION OBSERVER
// ============================================

const initScrollAnimations = () => {
    const hiddenElements = document.querySelectorAll(SELECTORS.hiddenElements);

    if (hiddenElements.length === 0) {
        console.warn('Nenhum elemento com animação de scroll encontrado');
        return;
    }

    /**
     * Intersection Observer para animações de entrada suave
     * Ativa a animação quando o elemento entra na viewport
     */
    const observerOptions = {
        threshold: CONFIG.INTERSECTION_THRESHOLD,
        rootMargin: '0px 0px -50px 0px',
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add(CONFIG.ANIMATION_CLASS);
                // Remover observação após animação (otimização)
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    hiddenElements.forEach((el) => observer.observe(el));
};

// ============================================
// BOTÃO BACK-TO-TOP
// ============================================

const initBackToTopButton = () => {
    const backToTopBtn = document.querySelector(SELECTORS.backToTop);

    if (!validateElement(backToTopBtn, 'Back-to-Top Button')) {
        return;
    }

    /**
     * Debounced scroll listener para mostrar/ocultar botão
     */
    const handleScroll = debounce(() => {
        if (window.scrollY > CONFIG.SCROLL_THRESHOLD) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    }, CONFIG.DEBOUNCE_DELAY);

    window.addEventListener('scroll', handleScroll);

    /**
     * Smooth scroll ao clicar no botão
     */
    backToTopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    });
};

// ============================================
// FILTROS DE PORTFOLIO
// ============================================

const initPortfolioFilters = () => {
    const filterButtons = document.querySelectorAll(SELECTORS.filterButtons);
    const portfolioCards = document.querySelectorAll(SELECTORS.portfolioCards);

    if (filterButtons.length === 0 || portfolioCards.length === 0) {
        return;
    }

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active de todos os botões
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Adiciona active ao botão clicado
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            // Filtra os cards
            portfolioCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                if (filterValue === 'all' || cardCategory === filterValue) {
                    card.style.display = 'block';
                    card.classList.remove(CONFIG.HIDDEN_CLASS);
                    card.classList.add(CONFIG.ANIMATION_CLASS);
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
};

// ============================================
// PERFORMANCE: Lazy Loading de Imagens
// ============================================

const initLazyLoadImages = () => {
    const images = document.querySelectorAll('img[loading="lazy"]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('loading');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }
};

// ============================================
// INICIALIZAÇÃO
// ============================================
// LOADING SCREEN
// ============================================

const hideLoadingScreen = () => {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        setTimeout(() => {
            loadingScreen.classList.add('hide');
        }, 500);
    }
};

// ============================================

/**
 * Função principal de inicialização
 * Executa todos os módulos quando o DOM está pronto
 */
const initApp = () => {
    console.log('🚀 Inicializando aplicação...');
    
    try {
        initMobileMenu();
        initScrollAnimations();
        initBackToTopButton();
        initPortfolioFilters();
        initLazyLoadImages();
        lucide.createIcons();
        hideLoadingScreen();
        
        console.log('✅ Aplicação iniciada com sucesso!');
    } catch (error) {
        console.error('❌ Erro ao inicializar aplicação:', error);
    }
};

/**
 * Executar quando o DOM estiver completamente carregado
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}