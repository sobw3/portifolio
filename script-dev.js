document.addEventListener('DOMContentLoaded', () => {

    // --- Validação Inicial das Bibliotecas ---
    // Verifica se GSAP está carregado. Se não, exibe um erro e interrompe.
    if (typeof gsap === 'undefined') {
        console.error("GSAP não foi carregado. As animações baseadas em GSAP não funcionarão.");
        return; 
    }
    // Registra os plugins do GSAP utilizados no projeto.
    gsap.registerPlugin(MotionPathPlugin);

    // --- 1. ANIMAÇÃO DE FUNDO "DIGITAL RAIN" (p5.js) ---
    // Verifica se p5.js está carregado. Se não, exibe um aviso.
    if (typeof p5 !== 'undefined') {
        
        let sketch = function(p) {
            let particles = [];
            const numParticles = 250; // Quantidade de partículas para a "chuva digital"

            p.setup = function() {
                // Cria o canvas e o anexa ao elemento HTML '#dev-background'.
                let canvas = p.createCanvas(p.windowWidth, p.windowHeight);
                canvas.parent('dev-background');
                
                // Cria as partículas e as adiciona ao array.
                for(let i = 0; i < numParticles; i++) {
                    particles.push(new Particle(p));
                }
            };

            p.draw = function() {
                p.clear(); // Limpa o canvas a cada frame para evitar o rastro.
                // Atualiza e exibe cada partícula.
                particles.forEach(particle => {
                    particle.update();
                    particle.show();
                });
            };

            // Classe para definir cada partícula individual.
            class Particle {
                constructor(p) {
                    this.p = p;
                    this.x = p.random(p.width); // Posição X aleatória na tela.
                    this.y = p.random(-p.height, 0); // Começa acima da tela.
                    this.len = p.random(15, 50); // Comprimento da "gota" de código.
                    this.speed = p.random(3, 8); // Velocidade de queda.
                    this.opacity = p.random(0.05, 0.4); // Opacidade sutil.
                    // Cor da partícula: a maioria roxa, uma pequena chance de ser verde brilhante.
                    this.color = p.random() > 0.95 ? [37, 211, 102, this.opacity * 255] : [190, 100, 255, this.opacity * 255]; 
                }

                update() {
                    this.y += this.speed;
                    // Se a partícula sair da tela, reposiciona ela no topo.
                    if (this.y > this.p.height) {
                        this.y = p.random(-200, 0);
                        this.x = p.random(p.width);
                    }
                }

                show() {
                    this.p.stroke(this.color);
                    this.p.strokeWeight(1.5);
                    this.p.line(this.x, this.y, this.x, this.y + this.len);
                }
            }

            // Redimensiona o canvas quando a janela é redimensionada.
            p.windowResized = function() {
                p.resizeCanvas(p.windowWidth, p.windowHeight);
            };
        };
        // Inicia a instância do p5.js.
        new p5(sketch);

    } else {
        console.warn("p5.js não foi carregado. A animação de fundo 'Digital Rain' não funcionará.");
    }

    // --- 2. ANIMAÇÃO DE ENTRADA DA SEÇÃO HERO ---
    const heroTl = gsap.timeline({ delay: 0.5 }); // Inicia após 0.5 segundos.
    heroTl.to('.dev-title .line > span', {
        y: 0,           // Move o texto para a posição original.
        opacity: 1,     // Torna o texto visível.
        duration: 1.5,  // Duração da animação.
        ease: 'expo.out', // Tipo de suavização.
        stagger: 0.2    // Atraso entre a animação de cada linha.
    })
    .from('.dev-subtitle', {
        autoAlpha: 0, // Opacidade e visibilidade.
        y: 30,        // Começa 30px abaixo.
        duration: 1.2,
        ease: 'expo.out'
    }, "-=1.0"); // Começa 1 segundo antes da animação anterior terminar, para sobreposição.


    // --- 3. ARQUITETURA DE ANIMAÇÃO NO SCROLL (Intersection Observer) ---
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    // Verifica se o navegador suporta Intersection Observer para performance e compatibilidade.
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Adiciona a classe que dispara as animações CSS.
                    entry.target.classList.add('is-visible');

                    // Lógica para contadores de estatísticas (animação GSAP).
                    const numberEl = entry.target.querySelector('.stat-number');
                    if (numberEl && !numberEl.classList.contains('is-animating')) {
                        numberEl.classList.add('is-animating');
                        animateCounter(numberEl);
                    }
                    
                    // Lógica para SVGs animados (animações GSAP).
                    const svgElement = entry.target.querySelector('.animated-svg');
                    if (svgElement && !svgElement.classList.contains('is-animating')) {
                        svgElement.classList.add('is-animating');
                        if (svgElement.id === 'delivery-map') animateDeliveryMap();
                        if (svgElement.id === 'finance-chart') animateFinanceChart();
                    }
                    
                    // Para de observar o elemento após ele ser animado uma vez.
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 }); // Dispara quando 20% do elemento está visível.

        animatedElements.forEach(el => observer.observe(el));
    } else {
        // Fallback para navegadores sem Intersection Observer: torna tudo visível.
        animatedElements.forEach(el => el.classList.add('is-visible'));
    }

    // --- 4. FUNÇÕES DE ANIMAÇÃO ESPECÍFICAS (GSAP) ---

    // Animação de contadores de números.
    function animateCounter(element) {
        const finalValue = parseFloat(element.getAttribute('data-final-value'));
        const isPercentage = element.textContent.includes('%');
        
        let counter = { value: 0 }; // Objeto proxy para animar o valor.
        gsap.to(counter, {
            value: finalValue,
            duration: 2.0, // Duração ajustada.
            ease: 'power3.out', // Tipo de suavização.
            onUpdate: () => {
                // Atualiza o texto do elemento.
                let text = isPercentage ? `+${Math.ceil(counter.value)}%` : `+${Math.ceil(counter.value)}`;
                element.textContent = text;
            }
        });
    }
    
    // Animação do SVG do mapa de delivery.
    function animateDeliveryMap() {
        const tl = gsap.timeline();
        // Animação do trajeto da rota.
        tl.fromTo(".map-route", { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 2.5, ease: "power2.inOut" })
          // Animação do motoboy se movendo pela rota.
          .to(".motoboy", { duration: 4.5, motionPath: { path: ".map-route", align: ".map-route", autoRotate: true, alignOrigin: [0.5, 0.5] }, ease: "power1.inOut", repeat: -1, repeatDelay: 0.5 }, 0)
          // Animação do "ping" do motoboy.
          .fromTo(".motoboy-ping", { scale: 0, opacity: 1 }, { scale: 4, opacity: 0, duration: 1.2, repeat: -1, ease: "power2.out" }, 0.2);
    }

    // Animação do SVG do gráfico financeiro.
    function animateFinanceChart() {
        const tl = gsap.timeline();
        // Animação das barras do gráfico.
        tl.from(".bar", { 
            attr: { height: 0, y: 180 }, // Começa com altura zero e na base.
            duration: 1.0, 
            ease: "elastic.out(1, 0.75)", 
            stagger: 0.15 // Atraso entre cada barra.
        })
          // Animação da linha do gráfico.
          .fromTo(".line-path", { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 2.0, ease: "power2.inOut" }, "<0.4")
          // Animação dos pontos na linha do gráfico.
          .from(".line-dot", { scale: 0, autoAlpha: 0, stagger: 0.1, duration: 0.4, ease: "back.out(1.7)" }, "-=1.3");
    }

    // --- 5. EFEITO 3D INTERATIVO NOS SKILLS (Mouse Parallax) ---
    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            // Calcula a posição do mouse em relação ao centro do card.
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Anima a rotação e a escala do card usando GSAP.
            gsap.to(card, { 
                duration: 0.4, 
                rotationX: -y / 18, // Inverte o eixo Y para um efeito mais intuitivo.
                rotationY: x / 18,  // Controla a rotação em Y.
                scale: 1.08,        // Aumenta ligeiramente o card.
                ease: 'power2.out' 
            });
        });
        card.addEventListener('mouseleave', () => {
            // Retorna o card ao estado original com uma animação elástica.
            gsap.to(card, { 
                duration: 1.2, 
                rotationX: 0, 
                rotationY: 0, 
                scale: 1, 
                ease: 'elastic.out(1, 0.4)' 
            });
        });
    });

});