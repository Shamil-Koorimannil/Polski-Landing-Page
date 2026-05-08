document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('video-canvas');
    const ctx = canvas.getContext('2d');
    const scrollContainer = document.getElementById('video-scroll-container');
    
    // Check if we are on mobile (container is visible)
    if (getComputedStyle(scrollContainer).display === 'none') {
        return; // Don't initialize on desktop
    }

    const frameCount = 305;
    const startFrame = 1000;
    const images = [];
    const imagePath = (index) => `Polski landing/magnific_camera-moving-backwards._2944336765_${index}.jpg`;
    
    // Set canvas dimensions
    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        renderFrame(currentFrameIndex);
    };

    window.addEventListener('resize', resizeCanvas);

    // Preload images progressively
    let loadedCount = 0;
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = imagePath(startFrame + i);
        images.push(img);
        
        if (i === 0) {
            img.onload = () => {
                resizeCanvas(); // Render the first frame as soon as it loads
            };
        }
    }

    let currentFrameIndex = 0;

    // Helper to draw image like object-fit: cover
    const drawImageProp = (ctx, img, canvasWidth, canvasHeight) => {
        const imgRatio = img.width / img.height;
        const canvasRatio = canvasWidth / canvasHeight;
        let renderWidth, renderHeight, x, y;

        if (canvasRatio > imgRatio) {
            renderWidth = canvasWidth;
            renderHeight = canvasWidth / imgRatio;
            x = 0;
            y = (canvasHeight - renderHeight) / 2;
        } else {
            renderWidth = canvasHeight * imgRatio;
            renderHeight = canvasHeight;
            x = (canvasWidth - renderWidth) / 2;
            y = 0;
        }

        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        ctx.drawImage(img, x, y, renderWidth, renderHeight);
    };

    const renderFrame = (index) => {
        if (images[index] && images[index].complete && images[index].naturalWidth !== 0) {
            drawImageProp(ctx, images[index], canvas.width, canvas.height);
        }
    };

    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                // Calculate scroll progress within the container
                const containerRect = scrollContainer.getBoundingClientRect();
                const containerTop = containerRect.top + window.scrollY;
                const containerHeight = scrollContainer.scrollHeight - window.innerHeight;
                
                let scrollProgress = (window.scrollY - containerTop) / containerHeight;
                
                // Clamp between 0 and 1
                scrollProgress = Math.max(0, Math.min(1, scrollProgress));
                
                // Calculate frame index
                const frameIndex = Math.min(
                    frameCount - 1,
                    Math.floor(scrollProgress * frameCount)
                );
                
                // Fade out scroll indicator
                const indicator = document.getElementById('scroll-indicator');
                if (indicator) {
                    if (scrollProgress > 0.05) {
                        indicator.style.opacity = '0';
                    } else {
                        indicator.style.opacity = '1';
                    }
                }

                if (frameIndex !== currentFrameIndex) {
                    currentFrameIndex = frameIndex;
                    renderFrame(currentFrameIndex);
                }
                ticking = false;
            });
            ticking = true;
        }
    });

    // --- Countdown Logic ---
    // User configuration: Set the target launch date and time here
    const targetLaunchDate = new Date("2026-05-14T17:00:00").getTime();

    const updateCountdown = () => {
        const now = new Date().getTime();
        const distance = targetLaunchDate - now;

        if (distance < 0) {
            document.getElementById("cd-days").innerText = "00";
            document.getElementById("cd-hours").innerText = "00";
            document.getElementById("cd-minutes").innerText = "00";
            return; // Countdown finished
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

        // Pad with leading zeros
        document.getElementById("cd-days").innerText = days.toString().padStart(2, '0');
        document.getElementById("cd-hours").innerText = hours.toString().padStart(2, '0');
        document.getElementById("cd-minutes").innerText = minutes.toString().padStart(2, '0');
    };

    // Update countdown every second
    updateCountdown();
    setInterval(updateCountdown, 1000);
    // -----------------------

    // Initial sizing
    resizeCanvas();
});
