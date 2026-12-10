# TASKFLOW - Görev ve Proje Yönetim Sistemi API

## 📋 Proje Hakkında

TASKFLOW, ekip içerisindeki görevlerin, projelerin ve çalışanların sorumluluklarını takip etmek için geliştirilmiş bir REST API sistemidir. Bu sistem, görevlerin oluşturulmasını, çalışanlara atanmasını, durumlarının takibini, önceliklendirilmesini, filtrelenmesini ve temel raporlama süreçlerini desteklemektedir.

### Sistem Özellikleri

#### Zorunlu Özellikler ✅
- ✅ Görev oluşturma (CREATE)
- ✅ Görev listeleme (READ ALL)
- ✅ Görev detayı görüntüleme (READ BY ID)
- ✅ Görev güncelleme (UPDATE)
- ✅ Görev silme (DELETE)
- ✅ Logger Middleware (Tüm istekleri loglama)
- ✅ Error Handler Middleware

#### İsteğe Bağlı Özellikler (Implemente Edildi) ✅
- ✅ Duruma göre filtreleme (`?status=completed`)
- ✅ Önceliğe göre filtreleme (`?priority=high`)
- ✅ Görev arama (`/search?keyword=backend`)
- ✅ Kullanıcı bazlı listeleme (`/assignee/musa`)
- ✅ Sayfalama (`?page=1&limit=10`)
- ✅ Sıralama (`?sort=createdAt&order=asc`)
- ✅ Validation Middleware (title, description, priority, assignee doğrulama)
- ✅ Raporlama Servisleri (Tamamlanan, Bekleyen, Özet raporlar)

---

## 🚀 Kurulum

### Gereksinimler
- Node.js (v14 veya üzeri)
- npm veya yarn

### Adım 1: Projeyi Klonlayın
```bash
git clone <repo-url>
cd api-proje
```

### Adım 2: Bağımlılıkları Yükleyin
```bash
npm install
```

### Adım 3: Ortam Değişkenlerini Ayarlayın
Proje kök dizininde `.env` dosyası oluşturun (`.env.example` dosyasını kopyalayabilirsiniz):
```bash
cp .env.example .env
```

`.env` dosyası içeriği:
```env
PORT=3000
```

⚠️ **GÜVENLİK UYARISI:** `.env` dosyası asla GitHub'a yüklenmemelidir! Bu dosya `.gitignore`'da listelenmiştir.

### Adım 4: Sunucuyu Başlatın

**Production Modu:**
```bash
npm start
```

**Development Modu (otomatik yeniden başlatma):**
```bash
npm run dev
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde çalışacaktır.

---

## 📂 Proje Yapısı

```
api-proje/
│
├── src/
│   ├── controllers/           # İş mantığı
│   │   ├── taskController.js
│   │   └── reportController.js
│   │
│   ├── middleware/            # Ara katman işlevleri
│   │   ├── logger.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   └── validateTask.js
│   │
│   ├── routes/                # Endpoint tanımları
│   │   ├── taskRoutes.js
│   │   └── reportRoutes.js
│   │
│   ├── utils/                 # Yardımcı fonksiyonlar
│   │   └── file.js
│   │
│   ├── app.js                 # Express uygulama yapılandırması
│   └── server.js              # Sunucu başlatma
│
├── data/
│   └── tasks.json             # Veri depolama
│
├── .env                       # Ortam değişkenleri
├── .gitignore
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

### Ana Endpoint
```
GET /
```
API'nin çalışıp çalışmadığını kontrol eder.

---

### 📝 Görev Yönetimi Endpoints

#### 1. Yeni Görev Oluşturma
```
POST /api/tasks
```

**Request Body:**
```json
{
  "title": "Backend API Geliştirme",
  "description": "REST API endpoint'lerinin geliştirilmesi",
  "assignee": "Ahmet Yılmaz",
  "priority": "high"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Görev başarıyla oluşturuldu.",
  "data": {
    "id": 1,
    "title": "Backend API Geliştirme",
    "description": "REST API endpoint'lerinin geliştirilmesi",
    "assignee": "Ahmet Yılmaz",
    "priority": "high",
    "status": "pending",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": null
  }
}
```

**Ekran Görüntüsü:**

![Görev Oluşturma](./postman/postTasks.png)

---

#### 2. Tüm Görevleri Listeleme
```
GET /api/tasks
```

**Query Parametreleri:**
- `status` - Duruma göre filtrele (pending, in-progress, completed)
- `priority` - Önceliğe göre filtrele (low, medium, high)
- `page` - Sayfa numarası (varsayılan: 1)
- `limit` - Sayfa başına kayıt (varsayılan: 10, max: 100)
- `sort` - Sıralama alanı (createdAt, priority)
- `order` - Sıralama yönü (asc, desc)

**Örnekler:**
```
GET /api/tasks
GET /api/tasks?status=completed
GET /api/tasks?priority=high
GET /api/tasks?page=1&limit=5
GET /api/tasks?sort=createdAt&order=desc
GET /api/tasks?status=pending&priority=high&page=1&limit=10
```

**Ekran Görüntüsü:**

![Görev Listeleme](./postman/getTasks.png)

---

#### 3. Görev Detayı Görüntüleme
```
GET /api/tasks/:id
```

**Örnek:**
```
GET /api/tasks/1
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Backend API Geliştirme",
    "description": "REST API endpoint'lerinin geliştirilmesi",
    "assignee": "Ahmet Yılmaz",
    "priority": "high",
    "status": "pending",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": null
  }
}
```

**Ekran Görüntüsü:**

![Görev Detayı](./postman/gorevDETAYI.png)

---

#### 4. Görev Güncelleme
```
PUT /api/tasks/:id
```

**Request Body (Tüm alanlar opsiyonel):**
```json
{
  "title": "Backend API Geliştirme - Güncellenmiş",
  "description": "REST API ve veritabanı entegrasyonu",
  "assignee": "Mehmet Demir",
  "priority": "medium",
  "status": "in-progress"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Görev başarıyla güncellendi.",
  "data": {
    "id": 1,
    "title": "Backend API Geliştirme - Güncellenmiş",
    "description": "REST API ve veritabanı entegrasyonu",
    "assignee": "Mehmet Demir",
    "priority": "medium",
    "status": "in-progress",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T14:20:00.000Z"
  }
}
```

**Ekran Görüntüsü:**

![Görev Güncelleme](./postman/gorevGuncelleme.png)

---

#### 5. Görev Silme
```
DELETE /api/tasks/:id
```

**Örnek:**
```
DELETE /api/tasks/1
```

**Response (200):**
```json
{
  "success": true,
  "message": "Görev başarıyla silindi.",
  "data": {
    "id": 1,
    "title": "Backend API Geliştirme",
    ...
  }
}
```

**Ekran Görüntüsü:**

![Görev Silme](./postman/silme.png)

---

#### 6. Görev Arama
```
GET /api/tasks/search?keyword=backend
```

**Response (200):**
```json
{
  "success": true,
  "keyword": "backend",
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "Backend API Geliştirme",
      ...
    }
  ]
}
```

---

#### 7. Çalışana Göre Görev Listeleme
```
GET /api/tasks/assignee/:name
```

**Örnek:**
```
GET /api/tasks/assignee/ahmet
```

**Response (200):**
```json
{
  "success": true,
  "assignee": "ahmet",
  "count": 3,
  "data": [
    {
      "id": 1,
      "assignee": "Ahmet Yılmaz",
      ...
    }
  ]
}
```

**Ekran Görüntüsü:**

![Çalışana Göre Arama](./postman/çalışanagörearama.png)

---

### 📊 Raporlama Endpoints

#### 1. Tamamlanan Görev Sayısı
```
GET /api/reports/completed
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "completedTasks": 5
  }
}
```

---

#### 2. Bekleyen Görev Sayısı
```
GET /api/reports/pending
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "pendingTasks": 3
  }
}
```

---

#### 3. Genel Sistem Özeti
```
GET /api/reports/summary
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalTasks": 10,
    "statusCounts": {
      "pending": 3,
      "in-progress": 2,
      "completed": 5
    },
    "priorityCounts": {
      "low": 2,
      "medium": 4,
      "high": 4
    },
    "completionRate": 50.00
  }
}
```

**Ekran Görüntüsü:**

![Raporlama](./postman/raporlama.png)

---

## 🧪 Postman ile Test

### Alınması Gereken Ekran Görüntüleri

Projenizi test ederken aşağıdaki endpoint'ler için ekran görüntüsü alınmalıdır:

#### Zorunlu Testler (5 Adet):

1. **POST /api/tasks** - Görev Oluşturma
   - Ekran görüntüsü: Request Body ve başarılı Response (201)

2. **GET /api/tasks** - Tüm Görevleri Listeleme
   - Ekran görüntüsü: Görev listesi Response (200)

3. **GET /api/tasks/:id** - Görev Detayı
   - Ekran görüntüsü: Tek bir görevin detaylı bilgileri (200)

4. **PUT /api/tasks/:id** - Görev Güncelleme
   - Ekran görüntüsü: Request Body ve güncellenmiş görev Response (200)

5. **DELETE /api/tasks/:id** - Görev Silme
   - Ekran görüntüsü: Silme işlemi sonucu (200)

#### İsteğe Bağlı Testler (Bonus):

6. **GET /api/tasks?status=completed** - Filtreleme

![Durum Filtreleme](./postman/filtre1.png)

![Öncelik Filtreleme](./postman/filtre2.png)

7. **GET /api/tasks?page=1&limit=5** - Sayfalama

![Sayfalama](./postman/sayfalama.png)

8. **GET /api/tasks/search?keyword=api** - Arama
9. **GET /api/tasks/assignee/ahmet** - Çalışana Göre Listeleme
10. **GET /api/reports/summary** - Raporlama

#### Hata Senaryoları (Validation):

11. **POST /api/tasks** - Eksik alan ile (400 Bad Request)

![Hata 1](./postman/hata1.png)

![Hata 2](./postman/hata2.png)

12. **GET /api/tasks/999** - Olmayan görev (404 Not Found)

![Hata 3](./postman/hata3.png)

---

### Postman Collection Import

Postman'de **Import** butonuna tıklayın ve aşağıdaki URL'i yapıştırın:
```
http://localhost:3000/api/tasks
```

---

## ⚙️ Veri Doğrulama (Validation)

Validation middleware otomatik olarak şu kontrolleri yapar:

### Yeni Görev Oluştururken (POST):
- ✅ `title` - Zorunlu, boş olamaz, string olmalı
- ✅ `description` - Zorunlu, boş olamaz, string olmalı
- ✅ `assignee` - Zorunlu, boş olamaz, string olmalı
- ✅ `priority` - Zorunlu, "low", "medium" veya "high" olmalı
- ❌ `status` - Yeni görevlerde gönderilemez (sunucu belirler)

### Görev Güncellerken (PUT):
- Tüm alanlar opsiyonel
- Gönderilen alanlar için aynı kurallar geçerli
- En az bir alan güncellenmelidir

### Hata Response Örneği:
```json
{
  "success": false,
  "message": "Veri doğrulama hatası.",
  "errors": [
    "Görev başlığı boş olamaz ve metin olmalıdır.",
    "Öncelik low, medium veya high olmalıdır."
  ]
}
```

---

## 🛠️ Teknolojiler

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **dotenv** - Ortam değişkenleri yönetimi
- **nodemon** - Geliştirme sırasında otomatik yeniden başlatma

---

## 📝 Veri Yapısı

### Task Modeli
```javascript
{
  "id": 1,                              // number - Otomatik artan ID
  "title": "Görev Başlığı",             // string - Görev başlığı
  "description": "Görev açıklaması",    // string - Detaylı açıklama
  "assignee": "Çalışan Adı",            // string - Atanan kişi
  "priority": "high",                   // enum - low, medium, high
  "status": "pending",                  // enum - pending, in-progress, completed
  "createdAt": "2024-01-15T10:30:00Z",  // ISO 8601 - Oluşturma tarihi
  "updatedAt": "2024-01-15T14:20:00Z"   // ISO 8601 - Güncelleme tarihi (null olabilir)
}
```

---

## 🔒 Hata Yönetimi

API, tüm hataları tutarlı bir formatta döndürür:

```json
{
  "success": false,
  "message": "Hata mesajı"
}
```

### HTTP Durum Kodları:
- **200** - Başarılı işlem
- **201** - Başarılı oluşturma
- **400** - Geçersiz istek (validation hatası)
- **404** - Kaynak bulunamadı
- **500** - Sunucu hatası

---

## 📊 Logger Middleware

Tüm API istekleri otomatik olarak konsola loglanır:

```
[2024-01-15T10:30:00.000Z] POST /api/tasks
[2024-01-15T10:30:05.000Z] GET /api/tasks
[2024-01-15T10:30:10.000Z] PUT /api/tasks/1
```

Format: `[Timestamp] METHOD /endpoint`

---

