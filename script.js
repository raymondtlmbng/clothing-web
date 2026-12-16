(() => {
    "use strict";

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* =====================================
       MOBILE NAVIGATION
    ===================================== */

    const menuToggle = $("#menuToggle");
    const navLinks = $(".nav-links");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.textContent = isOpen ? "✕" : "☰";
        });

        $$(".nav-links a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.textContent = "☰";
            });
        });

        document.addEventListener("click", event => {
            if (
                !navLinks.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                navLinks.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.textContent = "☰";
            }
        });
    }

    /* =====================================
       NAVBAR SCROLL EFFECT
    ===================================== */

    const navbar = $(".navbar");

    function updateNavbar() {
        if (!navbar) return;

        navbar.classList.toggle("scrolled", window.scrollY > 40);
    }

    window.addEventListener("scroll", updateNavbar, {
        passive: true
    });

    updateNavbar();

    /* =====================================
       SCROLL REVEAL ANIMATION
    ===================================== */

    const revealElements = $$(".reveal, .product-card, .process-item");

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.15,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        revealElements.forEach(element => {
            element.classList.add("is-visible");
        });
    }

    /* =====================================
       HERO PARALLAX
    ===================================== */

    const heroImage = $(".hero-image img");
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    if (heroImage && !prefersReducedMotion && !isTouch) {
        let ticking = false;

        window.addEventListener("scroll", () => {
            if (ticking) return;
            ticking = true;

            window.requestAnimationFrame(() => {
                const y = window.scrollY;

                if (y < window.innerHeight) {
                    heroImage.style.setProperty("--hero-shift", `${y * 0.12}px`);
                }

                ticking = false;
            });
        }, { passive: true });
    }

    /* =====================================
       ORDER FORM DEMO
    ===================================== */

    const orderForm = $("#orderForm");
    const orderMessage = $("#orderMessage");

    if (orderForm) {
        orderForm.addEventListener("submit", event => {
            event.preventDefault();

            const customerName = $("#customerName")?.value.trim();
            const customerPhone = $("#customerPhone")?.value.trim();
            const productType = $("#productType")?.value;
            const quantity = Number($("#quantity")?.value);
            const designNote = $("#designNote")?.value.trim();

            if (
                !customerName ||
                !customerPhone ||
                !productType ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                alert("Mohon lengkapi data pesanan dengan benar.");
                return;
            }

            const orderCode =
                "BTG-" + Date.now().toString().slice(-8);

            const orderData = {
                code: orderCode,
                name: customerName,
                phone: customerPhone,
                product: productType,
                quantity: quantity,
                note: designNote,
                status: "Pesanan diterima"
            };

            // Simpan sementara untuk kebutuhan demo.
            try {
                const orders = JSON.parse(
                    localStorage.getItem("batitongOrders") || "{}"
                );

                orders[orderCode] = orderData;

                localStorage.setItem(
                    "batitongOrders",
                    JSON.stringify(orders)
                );
            } catch (error) {
                console.error("Gagal menyimpan pesanan demo:", error);
            }

            if (orderMessage) {
                orderMessage.textContent =
                    `Pesanan berhasil dibuat! Kode pesanan: ${orderCode}`;

                orderMessage.classList.add("show");
            }

            orderForm.reset();
        });
    }

    /* =====================================
       ORDER TRACKING DEMO
    ===================================== */

    const trackButton = $("#trackButton");
    const orderCodeInput = $("#orderCode");
    const trackingResult = $("#trackingResult");

    if (trackButton && orderCodeInput && trackingResult) {
        trackButton.addEventListener("click", () => {
            const code = orderCodeInput.value.trim().toUpperCase();

            if (!code) {
                trackingResult.textContent =
                    "Masukkan kode pesanan terlebih dahulu.";
                return;
            }

            let orders = {};

            try {
                orders = JSON.parse(
                    localStorage.getItem("batitongOrders") || "{}"
                );
            } catch (error) {
                console.error("Gagal membaca data pesanan:", error);
            }

            const order = orders[code];

            if (!order) {
                trackingResult.textContent =
                    "Pesanan tidak ditemukan. Periksa kembali kode pesanan.";
                return;
            }

            trackingResult.replaceChildren();

            const heading = document.createElement("h3");
            heading.textContent = "Detail Pesanan";

            const details = [
                `Kode Pesanan: ${order.code}`,
                `Nama: ${order.name}`,
                `Produk: ${order.product}`,
                `Jumlah: ${order.quantity}`,
                `Status: ${order.status}`
            ];

            const list = document.createElement("ul");

            details.forEach(detail => {
                const item = document.createElement("li");
                item.textContent = detail;
                list.appendChild(item);
            });

            trackingResult.append(heading, list);
        });
    }

    /* =====================================
       CINEMATIC SCROLL ANIMATION
       GSAP + SCROLL TRIGGER
    ===================================== */

    function initCinematicAnimation() {
        const section = $(".cinematic-section");
        const stage = $(".cinematic-stage");
        const slides = $$(".cinematic-slide");
        const progressLine = $(".progress-line");
        const navbarEl = $(".navbar");

        if (!section || !stage || slides.length === 0) return;

        const gsap = window.gsap;
        const ScrollTrigger = window.ScrollTrigger;

        // Tanpa animasi (reduced motion / GSAP gagal dimuat):
        // semua slide tampil bertumpuk biasa, tidak ada yang hilang.
        if (prefersReducedMotion || !gsap || !ScrollTrigger) {
            section.classList.add("cin-static");
            return;
        }

        if (section.dataset.animationInitialized === "true") return;
        section.dataset.animationInitialized = "true";

        gsap.registerPlugin(ScrollTrigger);

        // Address bar HP naik/turun jangan memicu hitung ulang
        ScrollTrigger.config({ ignoreMobileResize: true });

        // Tinggi navbar -> CSS variable (stage = layar - navbar)
        const syncNavHeight = () => {
            const h = navbarEl ? navbarEl.offsetHeight : 0;
            document.documentElement.style.setProperty("--nav-h", h + "px");
            return h;
        };
        syncNavHeight();

        // Posisi awal. Pemusatan vertikal teks dipegang GSAP (yPercent),
        // bukan CSS transform, supaya tidak bentrok dan tidak "loncat".
        slides.forEach((slide, i) => {
            const image = $(".cinematic-image", slide);
            const content = $(".cinematic-content", slide);

            gsap.set(slide, { autoAlpha: i === 0 ? 1 : 0, zIndex: i + 1 });
            if (image) gsap.set(image, { scale: 1.15 });
            if (content) {
                gsap.set(content, {
                    yPercent: -50,
                    y: i === 0 ? 0 : 60,
                    autoAlpha: i === 0 ? 1 : 0
                });
            }
        });

        const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
                trigger: section,
                start: () => `top top+=${navbarEl ? navbarEl.offsetHeight : 0}`,
                end: () => `+=${stage.offsetHeight * (slides.length - 1)}`,
                pin: stage,
                scrub: 0.6,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onRefreshInit: syncNavHeight
            }
        });

        slides.forEach((slide, i) => {
            const image = $(".cinematic-image", slide);
            const content = $(".cinematic-content", slide);

            if (i === 0) {
                if (image) timeline.to(image, { scale: 1, duration: 1 }, 0);
                if (content) timeline.to(content, { y: -20, duration: 1 }, 0);
                return;
            }

            const prev = slides[i - 1];
            const prevContent = $(".cinematic-content", prev);

            // Slide baru masuk DI ATAS slide lama (tanpa layar gelap di tengah)
            timeline.fromTo(slide, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, ">");
            if (prevContent) {
                timeline.to(prevContent, { autoAlpha: 0, y: -40, duration: 0.5 }, "<");
            }
            if (image) {
                timeline.fromTo(image, { scale: 1.15 }, { scale: 1, duration: 1.2 }, "<");
            }
            if (content) {
                timeline.fromTo(
                    content,
                    { autoAlpha: 0, y: 60 },
                    { autoAlpha: 1, y: 0, duration: 0.7 },
                    "<0.3"
                );
            }
            // Setelah tertutup penuh, sembunyikan slide lama
            timeline.set(prev, { autoAlpha: 0 }, ">");
            // Jeda singkat supaya tiap slide sempat dibaca
            timeline.to({}, { duration: 0.4 });
        });

        if (progressLine) {
            gsap.set(progressLine, { scaleX: 0, transformOrigin: "left center" });
            timeline.to(progressLine, { scaleX: 1, duration: timeline.duration() }, 0);
        }

        // Hitung ulang hanya saat aset/font selesai dimuat.
        // (Listener resize manual dihapus: itu penyebab loncat di HP.)
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh, { once: true });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(refresh);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initCinematicAnimation, { once: true });
    } else {
        initCinematicAnimation();
    }

})();