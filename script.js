const canvas = document.getElementById('wheel');
const ctx = canvas.getContext('2d');
const optionInput = document.getElementById('optionInput');
const addBtn = document.getElementById('addBtn');
const spinBtn = document.getElementById('spinBtn');
const resultModal = document.getElementById('resultModal');
const resultText = document.getElementById('resultText');
const spinAgainBtn = document.getElementById('spinAgainBtn');
const newWheelBtn = document.getElementById('newWheelBtn');

let options = [];
const colors = ['#4a4e69', '#9a8c98', '#c9ada7', '#22223b', '#6d597a', '#b56576', '#355070', '#e56b6f'];

// Merkez ve yarıçap ayarları (İç çözünürlük 800x800 olduğu için)
const CENTER = 400; 
const RADIUS = 380; 

let currentRotation = 0;
let isSpinning = false;

optionInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addOption();
});

addBtn.addEventListener('click', addOption);

function addOption() {
    const text = optionInput.value.trim();
    if (text) {
        options.push(text);
        optionInput.value = '';
        updateWheel();
    }
}

function updateWheel() {
    spinBtn.disabled = options.length < 2;
    drawWheel();
}

function drawWheel() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (options.length === 0) {
        ctx.beginPath();
        ctx.arc(CENTER, CENTER, RADIUS, 0, 2 * Math.PI);
        ctx.fillStyle = '#27272a';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#3f3f46';
        ctx.stroke();
        return;
    }

    const arc = (2 * Math.PI) / options.length;

    for (let i = 0; i < options.length; i++) {
        const angle = currentRotation + i * arc;
        
        // Dilimi çiz
        ctx.beginPath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.moveTo(CENTER, CENTER);
        ctx.arc(CENTER, CENTER, RADIUS, angle, angle + arc);
        ctx.lineTo(CENTER, CENTER);
        ctx.fill();
        
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#1e1e24';
        ctx.stroke();

        // Metni çiz
        ctx.save();
        ctx.translate(CENTER, CENTER);
        ctx.rotate(angle + arc / 2);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff";
        
        // Metin boyutunu alana sığacak şekilde küçült
        let fontSize = 36; // Başlangıç puntosu
        const maxWidth = RADIUS - 60; // Merkeze ve kenarlara pay bırak
        
        // Dilim yüksekliğine göre maksimum punto tahmini
        const maxHeight = (RADIUS * arc) * 0.7; 

        ctx.font = `bold ${fontSize}px 'Segoe UI'`;
        
        // Genişlik veya yükseklik sınırlarını aşıyorsa puntoyu düşür
        while ((ctx.measureText(options[i]).width > maxWidth || fontSize > maxHeight) && fontSize > 12) {
            fontSize -= 2;
            ctx.font = `bold ${fontSize}px 'Segoe UI'`;
        }

        ctx.fillText(options[i], RADIUS - 20, 0);
        ctx.restore();
    }
}

// Çevirme Animasyonu (Olay Dinleyicileri)
spinBtn.addEventListener('click', spinWheel);

spinAgainBtn.addEventListener('click', () => {
    closeModal();
    setTimeout(() => {
        spinWheel();
    }, 300);
});

newWheelBtn.addEventListener('click', () => {
    closeModal();
    options = [];
    currentRotation = 0;
    updateWheel();
});

function spinWheel() {
    if (isSpinning || options.length < 2) return;
    isSpinning = true;

    // --- DEĞİŞİKLİK 1: SÜREYİ 4 SANİYEYE (4000ms) ÇIKARDIK ---
    const duration = 4000;
    // --------------------------------------------------------
    
    // extraSpins aynı kalabilir, çarkın tur sayısı için idealdir.
    const extraSpins = (Math.random() * 360 + 1800) * (Math.PI / 180); 
    const startingRotation = currentRotation; // Başlangıç noktasını kaydet
    const targetRotation = startingRotation + extraSpins;
    
    let start = null;

    // --- DEĞİŞİKLİK 2: YENİ, DAHA UZUN KUYRUKLU YAVAŞLAMA FONKSİYONU ---
    // Bu fonksiyon (easeOutQuart), çarkın sonunda çok daha nazik ve uzun süre süzülmesini sağlar.
    function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
    }
    // -------------------------------------------------------------------

    function animate(timestamp) {
        if (!start) start = timestamp;
        const progress = timestamp - start;
        const ratio = Math.min(progress / duration, 1);
        
        // Dönüş açısını zaman eğrisine göre hesapla (başlangıç noktasından itibaren)
        // --- BU SATIRI DA YENİ FONKSİYONLA GÜNCELLEDİK ---
        currentRotation = startingRotation + (targetRotation - startingRotation) * easeOutQuart(ratio);
        // -----------------------------------------------
        
        drawWheel();

        if (progress < duration) {
            requestAnimationFrame(animate);
        } else {
            isSpinning = false;
            currentRotation = targetRotation; // Hedef açıyı netleştir
            determineResult(); // Hemen sonucu belirle
        }
    }
    requestAnimationFrame(animate);
}

function determineResult() {
    const arc = (2 * Math.PI) / options.length;
    
    // Çarkın en tepesi (12 yönü) 270 derece (1.5 PI)
    const topAngle = (3 * Math.PI) / 2; 
    
    // Mevcut açının 360 içindeki karşılığı
    const normalizedRotation = currentRotation % (2 * Math.PI);
    
    // Kazanan indeksi matematiksel olarak hesapla
    const winningIndex = Math.floor(((topAngle - normalizedRotation + 2 * Math.PI) % (2 * Math.PI)) / arc);
    
    showModal(options[winningIndex]);
}

function showModal(result) {
    resultText.textContent = result;
    resultModal.classList.add('active');
}

function closeModal() {
    resultModal.classList.remove('active');
}

updateWheel();