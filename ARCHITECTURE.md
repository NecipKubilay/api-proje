# TASKFLOW - Kod Mimarisi ve Yapı Dokümantasyonu

## 📐 Mimari Genel Bakış

TASKFLOW API, **MVC (Model-View-Controller)** benzeri bir mimari pattern kullanılarak geliştirilmiştir. Ancak View katmanı yerine JSON response döndüğü için **Controller-Service-Data** katmanlı bir yapı benimsenmiştir.

### Mimari Prensipleri

1. **Separation of Concerns (Endişelerin Ayrılması)**
   - Her modül kendi sorumluluğunu taşır
   - İş mantığı, routing ve veri işlemleri ayrı katmanlarda

2. **Modüler Yapı**
   - Her özellik kendi dosyasında
   - Yeniden kullanılabilir kod parçaları

3. **Middleware Chain Pattern**
   - Request'ler sıralı middleware'lerden geçer
   - Her middleware tek bir sorumluluğa sahip

4. **RESTful API Design**
   - Kaynak odaklı endpoint yapısı
   - Standart HTTP metodları (GET, POST, PUT, DELETE)
   - Anlamlı HTTP durum kodları

---

## 🏗️ Katmanlı Mimari

```
┌─────────────────────────────────────────────────────┐
│                   CLIENT REQUEST                    │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│              MIDDLEWARE LAYER                       │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐    │
│  │  Logger  │→ │   JSON   │→ │  Validation   │    │
│  └──────────┘  └──────────┘  └───────────────┘    │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│                 ROUTING LAYER                       │
│           /api/tasks  |  /api/reports               │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│              CONTROLLER LAYER                       │
│  - Request handling                                 │
│  - Response formatting                              │
│  - Business logic orchestration                     │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│               DATA ACCESS LAYER                     │
│  - File operations (readTasks, writeTasks)          │
│  - Data persistence                                 │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│              DATA STORAGE (JSON)                    │
│                 data/tasks.json                     │
└─────────────────────────────────────────────────────┘
```

---

## 📁 Klasör Yapısı ve Sorumluluklar

### **1. `src/` - Kaynak Kodlar**

#### **`src/server.js`** - Giriş Noktası
```javascript
// Sorumluluklar:
// - Ortam değişkenlerini yükleme
// - Express uygulamasını başlatma
// - Port dinleme
```

**Ne Yapar:**
- `.env` dosyasından yapılandırmaları okur
- `app.js`'den Express uygulamasını import eder
- Belirtilen portta HTTP sunucusunu başlatır

**Neden Ayrı:**
- Test edilebilirlik (app'i başlatmadan test edebilme)
- Yapılandırma ile uygulama mantığının ayrılması

---

#### **`src/app.js`** - Express Uygulama Yapılandırması
```javascript
// Sorumluluklar:
// - Middleware'leri tanımlama
// - Route'ları bağlama
// - Global hata yönetimi
```

**Middleware Sırası (ÖNEMLİ!):**
```
1. logger          → Her isteği loglar
2. express.json()  → Request body'yi parse eder
3. Routes          → Endpoint'lere yönlendirir
4. 404 Handler     → Bulunmayan endpoint'leri yakalar
5. Error Handler   → Tüm hataları yakalar ve formatlar
```

**Neden Bu Sıra:**
- Logger en başta olmalı (tüm istekleri kaydetmek için)
- JSON parser route'lardan önce (body'yi okuyabilmek için)
- Error handler en sonda (tüm hataları yakalayabilmek için)

---

### **2. `src/routes/` - Endpoint Tanımlamaları**

#### **Route Dosyalarının Görevi:**
- HTTP metodlarını belirli path'lerle eşleştirme
- Middleware'leri route bazında uygulama
- Controller fonksiyonlarını çağırma

#### **`taskRoutes.js`** - Görev Yönetimi Endpoint'leri

```javascript
Router Yapısı:
├── POST   /                        → createTask
├── GET    /                        → getTasks (filtreleme, sayfalama)
├── GET    /search                  → searchTasks
├── GET    /assignee/:name          → getTasksByAssignee
├── GET    /:id                     → getTaskById
├── PUT    /:id                     → updateTask
└── DELETE /:id                     → deleteTask
```

**Route Sıralaması Neden Önemli:**
```javascript
// ✅ DOĞRU
router.get("/search", searchTasks);           // Önce spesifik
router.get("/:id", getTaskById);              // Sonra genel

// ❌ YANLIŞ
router.get("/:id", getTaskById);              // "search" kelimesini id olarak algılar
router.get("/search", searchTasks);           // Bu route'a asla ulaşılamaz!
```

**Validation Middleware Kullanımı:**
```javascript
router.post("/", validateTask, createTask);   // POST'ta zorunlu
router.put("/:id", validateTask, updateTask); // PUT'ta zorunlu
// GET, DELETE'te validation gerekmez
```

---

#### **`reportRoutes.js`** - Raporlama Endpoint'leri

```javascript
Router Yapısı:
├── GET /completed  → Tamamlanan görev sayısı
├── GET /pending    → Bekleyen görev sayısı
└── GET /summary    → Genel sistem özeti
```

---

### **3. `src/controllers/` - İş Mantığı**

#### **Controller'ların Sorumlulukları:**
1. Request'ten veri alma
2. İş mantığını yürütme
3. Data layer ile iletişim
4. Response formatını belirleme
5. Hata yönetimini next(error) ile iletme

#### **`taskController.js`** - Görev İşlemleri

**Fonksiyonlar ve Sorumlulukları:**

##### **1. `createTask`**
```javascript
İş Akışı:
1. Request body'den veri al (title, description, assignee, priority)
2. Mevcut görevleri oku (readTasks)
3. Yeni ID oluştur (mevcut max ID + 1)
4. Yeni görev objesi oluştur
5. Status'u otomatik "pending" yap
6. Timestamp'leri ekle (createdAt)
7. Görevleri dosyaya yaz (writeTasks)
8. 201 Created response dön
```

##### **2. `getTasks` (En Karmaşık Fonksiyon)**
```javascript
İş Akışı:
1. Query parametrelerini al ve doğrula
   - status: pending, in-progress, completed
   - priority: low, medium, high
   - page: pozitif integer
   - limit: 1-100 arası integer
   - sort: createdAt, priority
   - order: asc, desc

2. Validation hataları varsa 400 Bad Request dön

3. Tüm görevleri oku

4. FILTERING (status ve priority'ye göre)
   tasks = tasks.filter(...)

5. SORTING (createdAt veya priority'ye göre)
   tasks.sort((a, b) => ...)

6. PAGINATION (page ve limit varsa)
   - totalTasks hesapla
   - totalPages hesapla
   - slice ile sayfa verilerini al
   - Pagination metadata ekle

7. Response dön (200 OK)
```

**Neden Bu Sıralama:**
- Önce filtrele (gereksiz verileri eleme)
- Sonra sırala (doğru sırada göster)
- En son paginasyon (sıralı veriyi böl)

##### **3. `getTaskById`**
```javascript
İş Akışı:
1. URL'den ID'yi al (:id parametresi)
2. ID'yi number'a çevir
3. Tüm görevleri oku
4. ID ile eşleşen görevi bul (find)
5. Bulunamazsa 404 Not Found
6. Bulunursa 200 OK ile görevi dön
```

##### **4. `updateTask`**
```javascript
İş Akışı:
1. URL'den ID'yi al
2. Request body'den güncellenecek alanları al
3. Görev listesinde index bul (findIndex)
4. Bulunamazsa 404 Not Found
5. Mevcut veriyle yeni veriyi birleştir (spread operator)
6. updatedAt timestamp'i güncelle
7. Dosyaya yaz
8. 200 OK ile güncellenmiş görevi dön
```

**Partial Update (PATCH benzeri):**
```javascript
const updatedTask = {
  ...tasks[taskIndex],              // Mevcut veriler
  title: title ?? tasks[taskIndex].title,  // Yeni veri varsa kullan
  // ...diğer alanlar
  updatedAt: new Date().toISOString()
};
```

##### **5. `deleteTask`**
```javascript
İş Akışı:
1. ID'yi al ve bul
2. Bulunamazsa 404 Not Found
3. splice ile array'den kaldır
4. Dosyaya yaz
5. 200 OK ile silinen görevi dön (undo için)
```

##### **6. `searchTasks`**
```javascript
İş Akışı:
1. Query'den keyword al (?keyword=backend)
2. Keyword validation (boş olmamalı)
3. Keyword'ü normalize et (lowercase, trim)
4. Title ve description'da ara (includes)
5. Eşleşen görevleri dön
```

**Case-Insensitive Arama:**
```javascript
const searchKeyword = keyword.trim().toLowerCase();
const title = (task.title ?? "").toLowerCase();
// "Backend" ve "backend" aynı sonucu verir
```

##### **7. `getTasksByAssignee`**
```javascript
İş Akışı:
1. URL'den çalışan ismini al (/assignee/ahmet)
2. İsmi normalize et (Turkish locale - İ/i problemi için)
3. Assignee'si eşleşen görevleri filtrele
4. Sonuçları dön
```

**Turkish Locale Kullanımı:**
```javascript
.toLocaleLowerCase("tr-TR")
// "İstanbul" → "istanbul" (Türkçe karakterler doğru handle edilir)
```

---

#### **`reportController.js`** - Raporlama İşlemleri

##### **1. `getCompletedReport`**
```javascript
İş Akışı:
1. Tüm görevleri oku
2. Status'u "completed" olanları filtrele
3. Sayıyı dön
```

##### **2. `getPendingReport`**
```javascript
İş Akışı:
1. Tüm görevleri oku
2. Status'u "pending" olanları filtrele
3. Sayıyı dön
```

##### **3. `getSummaryReport` (En Kapsamlı)**
```javascript
İş Akışı:
1. Tüm görevleri oku

2. Toplam görev sayısı hesapla

3. STATUS DAĞILIMI:
   - reduce ile her status'tan kaç tane var hesapla
   - {pending: 3, in-progress: 2, completed: 5}

4. PRIORITY DAĞILIMI:
   - reduce ile her priority'den kaç tane var hesapla
   - {low: 2, medium: 4, high: 4}

5. TAMAMLANMA ORANI:
   - (completed / total) * 100
   - 2 ondalık basamağa yuvarla

6. Tüm istatistikleri dön
```

**Reduce Kullanımı:**
```javascript
const statusCounts = tasks.reduce((acc, task) => {
  if (Object.hasOwn(acc, task.status)) {
    acc[task.status]++;
  }
  return acc;
}, {
  pending: 0,
  "in-progress": 0,
  completed: 0
});
```

---

### **4. `src/middleware/` - Ara Katman İşlevleri**

#### **Middleware Nedir?**
Request ile Response arasında çalışan, zincir şeklinde işleyen fonksiyonlardır.

```javascript
// Middleware imzası
(req, res, next) => {
  // İşlemler
  next(); // Sonraki middleware'e geç
}
```

#### **`logger.js`** - İstek Loglama

```javascript
Sorumluluk:
- Her API isteğini konsola yazdırma
- Format: [Timestamp] METHOD /endpoint

Çalışma Prensibi:
1. Request gelir
2. Method, URL ve timestamp topla
3. Console'a yaz
4. next() ile sonraki middleware'e geç

Nerede Çalışır:
- app.use(logger) → TÜM route'lardan ÖNCE
```

**Çıktı Örneği:**
```
[2024-01-15T10:30:00.000Z] POST /api/tasks
[2024-01-15T10:30:05.000Z] GET /api/tasks
[2024-01-15T10:30:10.000Z] PUT /api/tasks/1
```

---

#### **`validateTask.js`** - Veri Doğrulama

```javascript
Sorumluluk:
- Request body'deki verileri doğrulama
- Hatalı veri varsa 400 Bad Request dönme
- Doğruysa next() ile devam etme

Validation Kuralları:

POST (Yeni Görev):
  ✅ title       → zorunlu, string, boş değil
  ✅ description → zorunlu, string, boş değil
  ✅ assignee    → zorunlu, string, boş değil
  ✅ priority    → zorunlu, "low"|"medium"|"high"
  ❌ status      → gönderilemez (sunucu belirler)

PUT (Güncelleme):
  ⚪ title       → opsiyonel, verilirse string olmalı
  ⚪ description → opsiyonel, verilirse string olmalı
  ⚪ assignee    → opsiyonel, verilirse string olmalı
  ⚪ priority    → opsiyonel, verilirse geçerli değer
  ⚪ status      → opsiyonel, verilirse geçerli değer
  ⚠️ En az bir alan güncellenmelidir!
```

**İş Mantığı:**
```javascript
1. Request method'u kontrol et (POST mu PUT mu?)
2. Body'nin JSON object olduğunu doğrula
3. Her alan için validation kurallarını çalıştır
4. Hataları errors array'inde topla
5. Hata varsa 400 response dön
6. Hata yoksa next() ile devam et
```

**Conditional Validation:**
```javascript
const isCreate = req.method === "POST";

// POST'ta zorunlu, PUT'ta opsiyonel
if (isCreate || title !== undefined) {
  if (typeof title !== "string" || title.trim() === "") {
    errors.push("Görev başlığı boş olamaz...");
  }
}
```

---

#### **`errorHandler.js`** - Global Hata Yönetimi

```javascript
Sorumluluk:
- Tüm hataları yakalama
- Kullanıcı dostu hata mesajları
- Tutarlı hata formatı
- Stack trace'i development'ta gösterme

Error Handler İmzası (4 parametre!):
(err, req, res, next) => { ... }
```

**Çalışma Prensibi:**
```javascript
1. Herhangi bir yerden next(error) çağrılır
2. Express otomatik bu middleware'e yönlendirir
3. HTTP status code belirle (err.statusCode || 500)
4. Error response formatla
5. Client'a gönder
```

**Error Response Formatı:**
```javascript
{
  "success": false,
  "message": "Hata mesajı",
  "error": "Development modda stack trace"
}
```

---

#### **`notFound.js`** - 404 Handler

```javascript
Sorumluluk:
- Tanımsız endpoint'lere gelen istekleri yakalama
- 404 hatası oluşturma
- Error handler'a yönlendirme

Nerede Çalışır:
- Tüm route'lardan SONRA
- Error handler'dan ÖNCE
```

---

### **5. `src/utils/` - Yardımcı Fonksiyonlar**

#### **`file.js`** - Veri Kalıcılığı

```javascript
Sorumluluk:
- JSON dosyasından okuma
- JSON dosyasına yazma
- Hata yönetimi
```

##### **`readTasks()`**
```javascript
İş Akışı:
1. fs.promises.readFile ile asenkron oku
2. JSON.parse ile JavaScript objesine çevir
3. Array dön
4. Hata olursa boş array dön
```

**Neden async/await:**
- Dosya okuma I/O işlemi (yavaş olabilir)
- Non-blocking olmalı (sunucu donmamalı)

##### **`writeTasks(tasks)`**
```javascript
İş Akışı:
1. JSON.stringify ile string'e çevir (pretty print)
2. fs.promises.writeFile ile asenkron yaz
3. Hata olursa throw et (controller'da yakalanır)
```

**Pretty Print:**
```javascript
JSON.stringify(tasks, null, 2)
// İkinci parametre: replacer (null = tümü)
// Üçüncü parametre: space (2 boşluk girintileme)
```

---

## 🔄 Request Flow (İstek Yaşam Döngüsü)

### Örnek: Yeni Görev Oluşturma

```
1. CLIENT
   │
   │  POST /api/tasks
   │  Body: { title: "...", description: "...", ... }
   │
   ▼
2. SERVER (server.js → app.js)
   │
   ▼
3. LOGGER MIDDLEWARE
   │  console.log("[timestamp] POST /api/tasks")
   │  next()
   ▼
4. JSON PARSER MIDDLEWARE
   │  req.body = { title: "...", description: "...", ... }
   │  next()
   ▼
5. ROUTER (taskRoutes.js)
   │  POST / ile eşleşti
   │  Route: router.post("/", validateTask, createTask)
   │
   ▼
6. VALIDATION MIDDLEWARE (validateTask)
   │  - title var mı? String mi? Boş değil mi?
   │  - description var mı? String mi?
   │  - priority geçerli mi? (low/medium/high)
   │  - status gönderilmiş mi? (hata!)
   │  
   │  ✅ Validation başarılı
   │  next()
   │
   ▼
7. CONTROLLER (createTask)
   │  - Mevcut görevleri oku (readTasks)
   │  - Yeni ID oluştur
   │  - Yeni görev objesi oluştur
   │  - Status = "pending" (otomatik)
   │  - createdAt = şimdi
   │  - Görevleri dosyaya yaz (writeTasks)
   │  
   │  res.status(201).json({ ... })
   │
   ▼
8. RESPONSE
   │  Status: 201 Created
   │  Body: {
   │    "success": true,
   │    "message": "Görev başarıyla oluşturuldu.",
   │    "data": { id: 1, title: "...", ... }
   │  }
   │
   ▼
9. CLIENT
```

### Hata Durumu Örneği

```
1. CLIENT
   │  POST /api/tasks
   │  Body: { title: "", priority: "super-high" }  ← Hatalı veri
   │
   ▼
...
   ▼
6. VALIDATION MIDDLEWARE
   │  - title boş! ❌
   │  - description yok! ❌
   │  - priority geçersiz! ❌
   │  
   │  errors = [
   │    "Görev başlığı boş olamaz...",
   │    "Görev açıklaması boş olamaz...",
   │    "Öncelik low, medium veya high olmalıdır."
   │  ]
   │
   │  res.status(400).json({
   │    success: false,
   │    message: "Veri doğrulama hatası.",
   │    errors: [...]
   │  })
   │
   │  ❗ next() ÇAĞRILMADI - controller'a GİTMEDİ
   │
   ▼
7. RESPONSE (400 Bad Request)
```

---

## 🎯 Design Patterns ve Best Practices

### 1. **Controller Pattern**
```javascript
// Controller fonksiyonları async olmalı
// Try-catch ile hata yönetimi
// next(error) ile error handler'a yönlendirme

const createTask = async (req, res, next) => {
  try {
    // İş mantığı
    res.status(201).json({ ... });
  } catch (error) {
    next(error);  // Error handler'a yönlendir
  }
};
```

### 2. **Middleware Chain Pattern**
```javascript
// Middleware'ler sırayla çalışır
// Her middleware next() çağırır
// Hata olursa next(error) çağırır

app.use(middleware1);  // 1. çalışır
app.use(middleware2);  // 2. çalışır
app.use(middleware3);  // 3. çalışır
```

### 3. **RESTful Resource Naming**
```javascript
// Resource: tasks
// Collection: GET /api/tasks
// Single item: GET /api/tasks/:id
// Create: POST /api/tasks
// Update: PUT /api/tasks/:id
// Delete: DELETE /api/tasks/:id
```

### 4. **Error Handling Pattern**
```javascript
// Özel hata oluşturma
const error = new Error("Görev bulunamadı.");
error.statusCode = 404;
throw error;  // veya next(error)

// Global error handler yakalar
```

### 5. **Separation of Concerns**
```javascript
// ✅ DOĞRU
routes     → Endpoint tanımları
controller → İş mantığı
utils      → Veri işlemleri

// ❌ YANLIŞ
routes → Hem endpoint hem iş mantığı hem veri işlemleri
```

### 6. **Async/Await Pattern**
```javascript
// Dosya okuma/yazma asenkron
// await ile bekle
// try-catch ile hata yakala

const tasks = await readTasks();  // Bekle
await writeTasks(tasks);          // Bekle
```

### 7. **Validation Pattern**
```javascript
// Early return
// Guard clauses
// Hata mesajlarını topla

if (!title) {
  errors.push("Title gerekli");
}

if (errors.length > 0) {
  return res.status(400).json({ ... });
}
```

---

## 🔐 Güvenlik Önlemleri

### 1. **Input Validation**
```javascript
// Tüm kullanıcı girdileri validate edilir
// Type checking (typeof)
// Value checking (allowedValues.includes())
// Range checking (1-100 arası)
```

### 2. **Error Information Disclosure**
```javascript
// Stack trace sadece development'ta
// Production'da genel mesajlar
if (process.env.NODE_ENV === "development") {
  response.error = err.stack;
}
```

### 3. **HTTP Status Codes**
```javascript
200 OK          → Başarılı okuma
201 Created     → Başarılı oluşturma
400 Bad Request → Validation hatası
404 Not Found   → Kaynak bulunamadı
500 Server Error→ Sunucu hatası
```

---

## 🧪 Test Edilebilirlik

### Neden Test Edilebilir?

1. **Modüler Yapı**
   - Her fonksiyon bağımsız test edilebilir
   - Dependency injection mümkün

2. **Separation of Concerns**
   - Controller'ları ayrı test et
   - Middleware'leri ayrı test et
   - Util fonksiyonlarını ayrı test et

3. **server.js ve app.js Ayrımı**
   ```javascript
   // Test'te sunucuyu başlatmadan test et
   const app = require("./app");
   const request = require("supertest");
   
   test("GET /api/tasks", async () => {
     const response = await request(app).get("/api/tasks");
     expect(response.status).toBe(200);
   });
   ```

---

## 📊 Veri Akışı Diyagramı

```
┌─────────────┐
│   CLIENT    │
└──────┬──────┘
       │
       │ HTTP Request
       ▼
┌─────────────┐
│   LOGGER    │  → console.log()
└──────┬──────┘
       │
       ▼
┌─────────────┐
│JSON PARSER  │  → req.body parse
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   ROUTER    │  → Endpoint matching
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ VALIDATION  │  → Data validation
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ CONTROLLER  │  → Business logic
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ DATA LAYER  │  → readTasks/writeTasks
└──────┬──────┘
       │
       ▼
┌─────────────┐
│tasks.json   │  → Persistent storage
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  RESPONSE   │  → JSON response
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   CLIENT    │
└─────────────┘
```

---

## 🚀 Performans Optimizasyonları

### 1. **Async/Await Kullanımı**
```javascript
// Non-blocking I/O
// Çoklu istekleri paralel handle edebilme
```

### 2. **Filter → Sort → Paginate Sırası**
```javascript
// Önce filtrele (az veri)
// Sonra sırala (filtrelenmiş veri)
// En son paginasyon (sıralı veri)
// Bu sıra en az işlem yükü oluşturur
```

### 3. **Early Return**
```javascript
// Validation hatası olunca hemen dön
// Gereksiz işlem yapma
if (errors.length > 0) {
  return res.status(400).json({ ... });
}
// Buraya kadar gelmez
```

---

## 📚 Genişletilebilirlik

### Nasıl Yeni Özellik Eklenir?

#### 1. Yeni Endpoint Eklemek
```javascript
// 1. routes/taskRoutes.js'e ekle
router.get("/my-new-endpoint", myNewController);

// 2. controller ekle
const myNewController = async (req, res, next) => {
  // İş mantığı
};

// 3. Export et
module.exports = { ..., myNewController };
```

#### 2. Yeni Middleware Eklemek
```javascript
// 1. middleware/myMiddleware.js oluştur
const myMiddleware = (req, res, next) => {
  // Middleware mantığı
  next();
};

// 2. app.js'de kullan
app.use(myMiddleware);
```

#### 3. Yeni Resource Eklemek
```javascript
// 1. routes/projectRoutes.js oluştur
// 2. controllers/projectController.js oluştur
// 3. data/projects.json oluştur
// 4. app.js'de route'u bağla
app.use("/api/projects", projectRoutes);
```

---

## 🎓 Öğrenme Kaynakları

Bu projede kullanılan kavramlar:
- Express.js Middleware
- RESTful API Design
- Async/Await ve Promise
- File System Operations
- Error Handling
- Validation Patterns
- MVC Architecture
- HTTP Methods ve Status Codes

---

## 💡 Mimari Kararların Gerekçeleri

### Neden JSON Dosyası?
- Basit ve anlaşılır
- Database kurulumu gerektirmiyor
- Prototipleme için ideal
- Eğitim amaçlı projeler için yeterli

### Neden Middleware Chain?
- Separation of concerns
- Reusable components
- Kolay test edilebilirlik
- Express'in native yaklaşımı

### Neden Controller-Data Layering?
- İş mantığı ile veri işlemlerinin ayrılması
- Gelecekte veritabanına geçiş kolaylığı
- Test edilebilirlik

### Neden Modüler Klasör Yapısı?
- Kod organizasyonu
- Büyük projelere ölçeklenebilirlik
- Takım çalışmasına uygunluk
- Bakım kolaylığı

---

