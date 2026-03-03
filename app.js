// =====================================================
//  Yapılacaklar Listesi — app.js
//  Tüm önemli satırlara Türkçe yorum eklenmiştir.
// =====================================================

// --- 1. DOM Elemanlarını Seç (id üzerinden) ---

// Kullanıcının görev yazdığı metin kutusu
const taskInput = document.getElementById("taskInput");

// "Ekle" butonu
const addBtn = document.getElementById("addBtn");

// Görevlerin listelendiği <ul> elemanı
const taskList = document.getElementById("taskList");

// "Görev yok" mesajını gösteren bölüm
const emptyState = document.getElementById("emptyState");

// Tamamlanan / toplam sayacı gösteren bölüm
const stats = document.getElementById("stats");

// --- 2. Görevleri Bellekte Tutan Dizi ---

// Her görev { id, text, completed } objesi olarak saklanır
let tasks = [];

// Benzersiz görev ID'si üretmek için sayaç
let nextId = 1;

// =====================================================
//  FONKSİYONLAR
// =====================================================

/**
 * Yeni bir görev ekler.
 * Input alanından değeri okur, doğrular ve listeye ekler.
 */
function addTask() {
  // Input değerini al ve baştaki/sondaki boşlukları temizle
  const text = taskInput.value.trim();

  // Boş giriş varsa işlemi durdur
  if (!text) {
    // Input kutusunu sallayarak kullanıcıyı uyar
    shakeInput();
    return;
  }

  // Yeni görev objesini oluştur
  const newTask = {
    id: nextId++,         // Benzersiz numara ver ve sayacı artır
    text: text,           // Görev metni
    completed: false,     // Başlangıçta tamamlanmamış
  };

  // Görevi diziye ekle
  tasks.push(newTask);

  // Input alanını temizle
  taskInput.value = "";

  // Odağı tekrar input kutusuna ver (kullanışlılık)
  taskInput.focus();

  // Ekran çıktısını yenile
  renderTasks();
}

/**
 * Belirtilen id'ye sahip görevi siler.
 * @param {number} id - Silinecek görevin id'si
 */
function deleteTask(id) {
  // Diziden ilgili görevi filtrele (eşleşeni çıkar)
  tasks = tasks.filter((task) => task.id !== id);

  // Ekranı güncelle
  renderTasks();
}

/**
 * Belirtilen id'ye sahip görevin tamamlanma durumunu tersine çevirir.
 * @param {number} id - Durumu değiştirilecek görevin id'si
 */
function toggleComplete(id) {
  // Dizide ilgili görevi bul
  const task = tasks.find((task) => task.id === id);

  // Bulunduysa tamamlama durumunu tersine çevir (true → false, false → true)
  if (task) {
    task.completed = !task.completed;
  }

  // Ekranı güncelle
  renderTasks();
}

/**
 * Tüm görev listesini DOM'a yazar.
 * Her çağrıda mevcut listeyi temizleyip yeniden oluşturur.
 */
function renderTasks() {
  // Önce listeyi temizle
  taskList.innerHTML = "";

  // Boş durum mesajını ve sayacı güncelle
  updateEmptyState();
  updateStats();

  // Her görev için bir liste elemanı (<li>) oluştur
  tasks.forEach((task) => {
    // Yeni bir <li> elemanı oluştur
    const li = document.createElement("li");
    li.className = "task-item"; // Temel CSS sınıfı

    // Görev tamamlandıysa "completed" CSS sınıfını ekle
    if (task.completed) {
      li.classList.add("completed");
    }

    // li'nin içini HTML olarak doldur
    li.innerHTML = `
      <!-- Tamamlanma durumu ikonu (daire / tik) -->
      <span class="task-status-icon">${task.completed ? "✓" : ""}</span>

      <!-- Görev metni -->
      <span class="task-text">${escapeHtml(task.text)}</span>

      <!-- Sil butonu: data-id ile hangi göreve ait olduğunu sakla -->
      <button
        class="btn btn--delete"
        data-id="${task.id}"
        title="Görevi sil"
        aria-label="Görevi sil"
      >🗑</button>
    `;

    // Satırın herhangi bir yerine tıklanınca (sil butonu hariç) tamamla/geri al
    li.addEventListener("click", (event) => {
      // Tıklanan eleman "sil" butonu ise tamamlama işlemini yapma
      if (event.target.closest(".btn--delete")) return;

      // Görevi tamamlandı / tamamlanmadı yap
      toggleComplete(task.id);
    });

    // Sil butonuna basıldığında görevi sil
    const deleteBtn = li.querySelector(".btn--delete");
    deleteBtn.addEventListener("click", (event) => {
      // Tıklamanın üst elemanlara yayılmasını durdur (li'nin click olayını tetiklememesi için)
      event.stopPropagation();

      // İlgili görevi sil
      deleteTask(task.id);
    });

    // Oluşturulan li'yi listeye ekle
    taskList.appendChild(li);
  });
}

/**
 * Liste boşsa "Henüz görev yok" mesajını gösterir, doluysa gizler.
 */
function updateEmptyState() {
  if (tasks.length === 0) {
    // Liste boş → mesajı göster
    emptyState.style.display = "block";
  } else {
    // Liste dolu → mesajı gizle
    emptyState.style.display = "none";
  }
}

/**
 * Tamamlanan / toplam görev sayısını günceller.
 */
function updateStats() {
  // Tamamlanan görev sayısını hesapla
  const completedCount = tasks.filter((task) => task.completed).length;
  const totalCount = tasks.length;

  // Görev yoksa sayacı gizle
  if (totalCount === 0) {
    stats.textContent = "";
    return;
  }

  // Sayacı güncelle
  stats.textContent = `${completedCount} / ${totalCount} tamamlandı`;
}

/**
 * Kullanıcı boş görev eklemeye çalışırsa input kutusunu hafifçe sallar.
 */
function shakeInput() {
  // Önceki animasyon sınıfı varsa kaldır (tekrar tetiklemek için)
  taskInput.classList.remove("shake");

  // Tarayıcının yeniden style hesaplaması yapması için kısa bekleme hilesi
  void taskInput.offsetWidth;

  // "shake" CSS sınıfını ekle (animasyonu tetikler)
  taskInput.classList.add("shake");

  // Animasyon bitince sınıfı kaldır
  taskInput.addEventListener(
    "animationend",
    () => taskInput.classList.remove("shake"),
    { once: true } // Olay yalnızca bir kez dinlensin
  );
}

/**
 * XSS saldırılarını önlemek için HTML özel karakterlerini kaçış karakterine çevirir.
 * @param {string} str - Güvenli hale getirilecek metin
 * @returns {string} - Kaçışlanmış metin
 */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str)); // Metin düğümü HTML'e dönüşmez
  return div.innerHTML;
}

// =====================================================
//  OLAY DİNLEYİCİLER (Event Listeners)
// =====================================================

// "Ekle" butonuna tıklanınca görev ekleme fonksiyonunu çalıştır
addBtn.addEventListener("click", addTask);

// Input kutusunda "Enter" tuşuna basılınca görev ekle
taskInput.addEventListener("keydown", (event) => {
  // Basılan tuş "Enter" mı kontrol et
  if (event.key === "Enter") {
    addTask();
  }
});

// =====================================================
//  UYGULAMA BAŞLANGICI
// =====================================================

// Sayfa ilk açıldığında boş durum mesajını göster
renderTasks();

// Sayfa yüklenince input kutusuna otomatik odaklan
taskInput.focus();
