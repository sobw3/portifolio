document.addEventListener('DOMContentLoaded', () => {

    // Garante que o GSAP está disponível
    if (typeof gsap === 'undefined') {
        console.error("GSAP não foi carregado. As animações não funcionarão.");
        return;
    }

    // 1. NOVA ANIMAÇÃO DE FUNDO - VÓRTICE DE CONEXÃO (p5.js)
    // Este código p5.js cria uma animação de partículas que simula um vórtice/rede de conexões
    if (typeof p5 !== 'undefined') {
        let sketch = function(p) {
            let particles = [];
            let numParticles = 100;
            let centerForce = 0.005; // Força para puxar partículas para o centro

            p.setup = function() {
                let canvas = p.createCanvas(p.windowWidth, p.windowHeight);
                canvas.parent('vortex-background'); // Anexa ao div vortex-background
                for (let i = 0; i < numParticles; i++) {
                    particles.push(new Particle(p));
                }
                p.noStroke();
                p.colorMode(p.HSB, 360, 100, 100, 1);
            };

            p.draw = function() {
                p.clear(); // Limpa o canvas para cada frame (fundo transparente)
                // p.background(0, 0, 0, 0.05); // Comentar para fundo transparente ou usar rgba para leve rastro

                let center = p.createVector(p.width / 2, p.height / 2);

                for (let i = 0; i < particles.length; i++) {
                    let particle = particles[i];
                    particle.applyForce(center, centerForce); // Puxa para o centro

                    // Aplica uma força de rotação (vórtice)
                    let toCenter = p.createVector(center.x - particle.pos.x, center.y - particle.pos.y);
                    let perp = p.createVector(-toCenter.y, toCenter.x).normalize().mult(0.01); // Ajuste este valor para a velocidade da rotação
                    particle.applyForce(p5.Vector.add(particle.pos, perp), 0.005); // Aplica a força tangencial

                    particle.update();
                    particle.show();

                    // Conecta partículas próximas (simula rede)
                    for (let j = i + 1; j < particles.length; j++) {
                        let other = particles[j];
                        let d = p.dist(particle.pos.x, particle.pos.y, other.pos.x, other.pos.y);
                        if (d < 80) { // Distância para conectar
                            let alpha = p.map(d, 0, 80, 0.3, 0); // Opacidade da linha
                            p.stroke(224, 176, 255, alpha); // Cor da linha (var(--accent-glow))
                            p.strokeWeight(0.5);
                            p.line(particle.pos.x, particle.pos.y, other.pos.x, other.pos.y);
                        }
                    }
                }
            };

            p.windowResized = function() {
                p.resizeCanvas(p.windowWidth, p.windowHeight);
                // Reinicia partículas para melhor adaptação ao novo tamanho
                particles = [];
                for (let i = 0; i < numParticles; i++) {
                    particles.push(new Particle(p));
                }
            };

            class Particle {
                constructor(p) {
                    this.p = p;
                    this.pos = p.createVector(p.random(p.width), p.random(p.height));
                    this.vel = p.createVector(p.random(-1, 1), p.random(-1, 1));
                    this.acc = p.createVector(0, 0);
                    this.maxSpeed = 2;
                    this.size = p.random(1, 3);
                    this.color = p.color(p.random(260, 300), 70, 90, p.random(0.3, 0.8)); // Tons de roxo/magenta
                    this.lifespan = 255; // Para fade out
                }

                update() {
                    this.vel.add(this.acc);
                    this.vel.limit(this.maxSpeed);
                    this.pos.add(this.vel);
                    this.acc.mult(0); // Reseta aceleração

                    this.lifespan -= 0.5; // Faz a partícula desaparecer lentamente
                    if (this.lifespan < 0) {
                        this.reposition();
                    }
                }

                applyForce(target, strength) {
                    let force = p5.Vector.sub(target, this.pos);
                    force.setMag(strength);
                    this.acc.add(force);
                }

                show() {
                    this.p.fill(this.color.levels[0], this.color.levels[1], this.color.levels[2], this.lifespan);
                    this.p.ellipse(this.pos.x, this.pos.y, this.size);
                }

                reposition() {
                    this.pos = p.createVector(p.random(p.width), p.random(p.height));
                    this.vel = p.createVector(p.random(-1, 1), p.random(-1, 1));
                    this.lifespan = 255;
                }
            }
        };
        new p5(sketch);
    } else {
        console.warn("p5.js não carregado. A animação de fundo Vortex não funcionará.");
    }


    // 2. ANIMAÇÃO DO HERO (À PROVA DE FALHAS)
    const heroTl = gsap.timeline({ delay: 0.5 });
    heroTl.to('.social-title .line > span', {
        y: 0,
        opacity: 1, // Garante que a opacidade volte ao normal
        duration: 1.5,
        ease: 'expo.out',
        stagger: 0.2
    })
    .from('.social-subtitle', {
        autoAlpha: 0,
        y: 30,
        duration: 1.2,
        ease: 'expo.out'
    }, "-=1.2");

    // 3. ARQUITETURA DE ANIMAÇÃO COM INTERSECTION OBSERVER
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');

                    // Lógica para disparar animações de números e gráficos
                    if (entry.target.classList.contains('stat-card')) {
                        const numberEl = entry.target.querySelector('.stat-number');
                        if (numberEl && !numberEl.classList.contains('is-animating')) {
                            numberEl.classList.add('is-animating');
                            animateCounter(numberEl);
                        }
                    }
                    if (entry.target.classList.contains('chart-card') && !entry.target.classList.contains('is-animating')) {
                        entry.target.classList.add('is-animating');
                        animateChart();
                    }
                    // Lógica para disparar animações das barras de progresso
                    if (entry.target.classList.contains('case-card')) {
                        const progressBar = entry.target.querySelector('.progress-bar');
                        const progressText = entry.target.querySelector('.progress-text');
                        if (progressBar && !progressBar.classList.contains('is-animating')) {
                            progressBar.classList.add('is-animating');
                            animateProgressBar(progressBar, progressText);
                        }
                    }
                    
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.2 // Aumenta o threshold para animar mais cedo
        });

        animatedElements.forEach(el => {
            observer.observe(el);
        });
    } else {
        // Fallback para navegadores antigos: apenas mostra os elementos.
        animatedElements.forEach(el => el.classList.add('is-visible'));
    }

    // 4. FUNÇÕES DE ANIMAÇÃO ESPECÍFICAS
    
    // Função para animar os contadores
    function animateCounter(element) {
        const finalValue = parseFloat(element.getAttribute('data-final-value'));
        const isPercentage = element.textContent.includes('%');
        
        let counter = { value: 0 };
        gsap.to(counter, {
            value: finalValue,
            duration: 2.5,
            ease: 'expo.out',
            onUpdate: () => {
                if (isPercentage) {
                    element.textContent = `+${Math.ceil(counter.value)}%`;
                } else {
                    element.textContent = `+${Math.ceil(counter.value)}`;
                }
            },
            overwrite: "auto" // Evita que múltiplas chamadas causem bugs
        });
    }

    // Função para animar o gráfico de linha (Corrigido)
    function animateChart() {
        const chartLine = document.querySelector('#engagement-chart .chart-line');
        const chartDots = document.querySelectorAll('#engagement-chart .chart-dots circle');
        
        // Garante que o gráfico já existe antes de tentar animar
        if (!chartLine) {
            console.warn("Elemento .chart-line não encontrado para animação.");
            return;
        }

        const lineLength = chartLine.getTotalLength();
        
        const chartTl = gsap.timeline({ overwrite: "auto" });
        chartTl.fromTo(chartLine, 
            { strokeDasharray: lineLength, strokeDashoffset: lineLength },
            { strokeDashoffset: 0, duration: 3, ease: 'power2.inOut' }
        )
        .fromTo(chartDots, 
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.2 },
            "-=2" // Começa antes da linha terminar de desenhar
        );
    }

    // Função para animar as barras de progresso
    function animateProgressBar(barElement, textElement) {
        const targetProgress = parseInt(barElement.getAttribute('data-progress'), 10);
        
        gsap.to(barElement, {
            width: `${targetProgress}%`,
            duration: 1.5,
            ease: "power2.out",
            overwrite: "auto"
        });

        let counter = { value: 0 };
        gsap.to(counter, {
            value: targetProgress,
            duration: 1.5,
            ease: "power2.out",
            onUpdate: () => {
                textElement.textContent = `${Math.ceil(counter.value)}%`;
            },
            overwrite: "auto"
        });
    }
});