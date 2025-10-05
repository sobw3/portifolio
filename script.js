document.addEventListener('DOMContentLoaded', () => {

    // 0. Lógica do Menu Hambúrguer (sem alterações)
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.classList.toggle('toggle');
    });
    document.querySelectorAll('.nav-links li a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                hamburger.classList.remove('toggle');
            }
        });
    });

    // 1. ANIMAÇÃO DA HERO (RECONSTRUÍDA SEM "BEM-VINDO" E AGORA PERFEITA)
    gsap.registerPlugin(ScrollTrigger, TextPlugin);

    // Esconde os elementos principais no início
    gsap.set('.main-title-line-1', { opacity: 0, y: 50 });
    gsap.set('.main-title-line-2', { opacity: 0, y: 50 });
    gsap.set('.cta-button', { opacity: 0, y: 30 });

    const heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.8 }); 

    heroTimeline
        // 1. Primeira linha do título aparece
        .to('.main-title-line-1', {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "expo.out"
        })
        // 2. Segunda linha do título aparece
        .to('.main-title-line-2', {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "expo.out"
        }, "-=0.7") // Começa um pouco antes da primeira terminar
        // 3. Botão CTA aparece
        .to('.cta-button', {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "back.out(1.2)" 
        }, "-=0.8"); // Começa antes dos títulos terminarem


    // 2. Animação da Timeline (Processo) com ScrollTrigger
    gsap.utils.toArray('.timeline-item').forEach((item, index) => {
        gsap.from(item, {
            autoAlpha: 0,
            y: 70, 
            scale: 0.9, 
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: item,
                start: 'top 85%',
                toggleActions: 'play none none reverse',
            },
            delay: index * 0.15 
        });
    });

    // 3. Configuração do Particles.js (Poeira Estelar - FINAL e Acelerado)
    const starParticlesConfig = { 
        "particles": { 
            "number": { "value": 350, "density": { "enable": true, "value_area": 1500 } }, // Mais partículas e área maior
            "color": { "value": "#ffffff" }, 
            "shape": { "type": "circle" }, 
            "opacity": { "value": 1, "random": true, "anim": { "enable": true, "speed": 1.2, "opacity_min": 0, "sync": false } }, 
            "size": { "value": 1.3, "random": true, "anim": { "enable": false } }, 
            "line_linked": { "enable": false }, 
            "move": { "enable": true, "speed": 2.5, "direction": "none", "random": true, "straight": false, "out_mode": "out", "bounce": false } // Movimento ainda mais rápido
        }, 
        "interactivity": { "detect_on": "canvas", "events": { "onhover": { "enable": false }, "onclick": { "enable": false }, "resize": true } }, 
        "retina_detect": true 
    };
    particlesJS('hero-particles', starParticlesConfig);
    particlesJS('process-particles', starParticlesConfig);
    particlesJS('contact-particles', starParticlesConfig);

    // 4. Animação de Entrada do Conteúdo dos Serviços
    gsap.utils.toArray('.service-column').forEach(column => {
        gsap.from(column.querySelector('.service-content'), {
            autoAlpha: 0, 
            y: 50, 
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: { 
                trigger: column, 
                start: 'top 75%', 
                toggleActions: 'play none none reverse' 
            }
        });
    });
    
    // 5. Animação Header no Scroll (Refinada)
    gsap.to(".main-header", {
        backgroundColor: "rgba(26, 11, 46, 0.95)", 
        boxShadow: "0 8px 30px rgba(0,0,0,0.7)", 
        borderBottomColor: "rgba(224, 176, 255, 0.4)", 
        duration: 0.3,
        scrollTrigger: { 
            trigger: "body", 
            start: "top -100", 
            end: "top -100", 
            scrub: true 
        }
    });

    // 6. Inicialização do Carrossel de Projetos (SwiperJS) - Agora com navegação e autoplay
    const swiper = new Swiper('.project-carousel', {
        loop: true,
        slidesPerView: 1,
        spaceBetween: 30,
        centeredSlides: true,
        effect: 'coverflow',
        coverflowEffect: {
            rotate: 15, 
            stretch: 0,
            depth: 80, 
            modifier: 1,
            slideShadows: false,
        },
        autoplay: { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }, // Autoplay e pausa ao passar o mouse
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { // Ativando botões de navegação
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        breakpoints: {
            768: {
                slidesPerView: 2,
                spaceBetween: 40,
            },
            1024: {
                slidesPerView: 3,
                spaceBetween: 50,
            }
        }
    });
});