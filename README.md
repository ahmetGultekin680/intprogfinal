# 🏫 Akıllı Okul Yönetim Bilgi Sistemi

Bu proje; **Next.js 16**, **MySQL 8.0**, **RabbitMQ (RPC / Message Broker)** ve **Yapay Zeka (OpenAI + Mammoth)** teknolojileri üzerine inşa edilmiş, mikroservis mimarisine sahip, event-driven (olay güdümlü) bir okul yönetim ve döküman analiz portalıdır.

---

## 🚀 Hızlı Başlangıç (Docker ile Çalıştırma)

Tüm sistemi tek bir komutla ayağa kaldırabilirsiniz. Öncelikle bilgisayarınızda **Docker** ve **Docker Compose** kurulu olduğundan emin olun.

1. Projenin ana dizinine gidin.
2. `.env` dosyasındaki `OPENAI_API_KEY` alanına kendi OpenAI API anahtarınızı girin:
   ```env
   OPENAI_API_KEY=your_real_openai_api_key_here
   ```
3. Aşağıdaki komutu çalıştırarak tüm cluster'ı (Next.js, MySQL, RabbitMQ ve Consumer'lar) ayağa kaldırın:
   ```bash
   docker-compose up --build -d
   ```
4. Veritabanının ve servislerin hazır olması için 10-15 saniye bekleyin. Sağlık kontrolleri tamamlandığında sistem kullanıma hazır olacaktır.

---

## 🌐 Docker Konteyner Bağlantıları ve Portlar

Uygulama çalıştıktan sonra aşağıdaki bağlantıları tarayıcınızda açabilirsiniz:

*   **💻 Okul Portalı Web Arayüzü (Next.js Frontend):** [http://localhost:3000](http://localhost:3000)
*   **📊 RabbitMQ Yönetim Paneli (Broker UI):** [http://localhost:15672](http://localhost:15672) (Kullanıcı: `admin` / Şifre: `admin123`)
*   **🛢️ Adminer (Web Tabanlı DB Yönetim İstemcisi):** [http://localhost:8080](http://localhost:8080) (Sunucu: `mysql`, Kullanıcı: `school_user`, Şifre: `school_pass`, Veritabanı: `school_db`)

---

## 🔑 Örnek Kullanıcı Hesapları (Bcrypt Hashes - Seed Data)

Sistem açıldığında test etmeniz için tüm roller otomatik olarak veritabanına eklenir. **Tüm hesapların şifresi ortak olarak `Admin123!`'tir.**

| Rol | E-posta Adresi | Şifre | Sistem Özellikleri |
|---|---|---|---|
| 👑 **Supervisor** | `supervisor@school.com` | `Admin123!` | Tüm kullanıcıların CRUD işlemleri, dinamik dosya kısıtlamalarını yönetme ve tüm logları anlık izleme. |
| 🧑‍🏫 **Öğretmen** | `teacher@school.com` | `Admin123!` | Not girişi yapma, ödev yükleme, yoklama ve döküman yönetimi. |
| 🧑‍🎓 **Öğrenci** | `student@school.com` | `Admin123!` | Ders programı izleme, sınav notlarını görme, ödev takibi ve AI RAG Chatbot asistanlığı. |
| 👨‍👩‍👦 **Veli** | `parent@school.com` | `Admin123!` | Öğrencinin not durumu, yoklama/devamsızlık günlüğü ve kurumsal duyuruları takip etme. |

---

## 🛢️ MySQL Veritabanı Yapılandırması ve credentials

Veritabanı olarak **MySQL 8.0** kullanılmıştır. Veriler esnekliği sağlamak adına **Hybrid JSON/JSONB** deseninde tutulmaktadır (`id (Auto Increment)`, `date`, `value (JSON)`).

*   **Database:** `school_db`
*   **Root Password:** `root_pass_2024`
*   **User / Password:** `school_user` / `school_pass`
*   **External Port (Host):** `3307` (Yerel MySQL çakışmalarını önlemek amacıyla `3307` portuna yönlendirilmiştir.)


### Sistemdeki Database Trigger, Function ve Stored Procedure'ler:
*   `trg_after_user_insert / update / delete`: Tüm veri değişikliklerini anlık algılayarak RabbitMQ log consumer kuyruğuna besleme yapar.
*   `sp_create_user`, `sp_update_user`: JSON parametreleri ile güvenli kullanıcı CRUD işlemlerini yürütür.
*   `fn_user_exists`, `fn_get_user_role`: Kullanıcı yetki ve e-posta kontrol fonksiyonları.

---

## 🤖 Yapay Zeka (AI), RAG ve Döküman Dönüştürme Testleri

Sisteme döküman yüklediğinizde, Next.js dosyayı alıp RabbitMQ `ai.queue` kuyruğuna gönderir. **Python AI Consumer** bu dosyaları alarak işler:

### 📝 Örnek 1: Prompt Komutları İşletme (.txt)
Aşağıdaki gibi satırlardan oluşan bir `.txt` dosyasını sisteme yükleyin:
```txt
Türkiye'nin başkenti neresidir?
Fizikte Einstein'ın görelilik kuramını kısaca açıkla.
10 + 25 işleminin sonucu nedir?
```
**Sonuç:** AI Consumer satırları okur, OpenAI API üzerinden cevapları alır ve dosyanın veritabanındaki JSON `ai_result` alanına cevapları yazar.

### 📄 Örnek 2: Word Dökümanını HTML'e Dönüştürme (.docx)
Hazırlanmış bir `.docx` uzantılı Word dosyasını sisteme yükleyin.
**Sonuç:** Python consumer `mammoth` kütüphanesini kullanarak dökümanı hatasız bir şekilde temiz **HTML koduna dönüştürür**. Bu HTML dosyasını arayüzde dosya detayına tıkladığınızda canlı olarak görüntüleyebilirsiniz.

### 💬 RAG Asistanı
Öğrenci veya diğer panellerdeki AI RAG asistan kutusuna dökümanlarla ilgili sorular sorabilirsiniz. AI, yüklediğiniz dökümanların içeriklerini otomatik tarayarak size doğrudan bağlamsal cevaplar üretecektir.

---

## 🏗️ Servis Mimarisi Şeması

```mermaid
graph TD
    A -->[Next.js Web Portal: Port 3000] -->|RPC Request| B(RabbitMQ: Port 5672)
    B -->|User/CRUD Events| C[Node.js Consumer]
    B -->|AI/Conversion Jobs| D[Python AI Consumer]
    C -->|Stored Procedures| E[(MySQL 8.0: Port 3306)]
    D -->|mammoth & OpenAI| E
    E -->|Triggers| B
```
