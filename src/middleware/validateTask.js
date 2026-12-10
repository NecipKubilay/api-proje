
const allowedPriorities = ["low", "medium", "high"];

const allowedStatuses = [
    "pending",
    "in-progress",
    "completed"
];

const validateTask = (req, res, next) => {

    const errors = [];

    const isCreate = req.method === "POST";

    if (!req.body || typeof req.body !== "object"
        || Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Geçerli bir JSON nesnesi gönderilmelidir."
        });
    }

    const {
        title,
        description,
        assignee,
        priority,
        status
    } = req.body;

    // Başlık kontrolü
    if (isCreate || title !== undefined) {
        if (typeof title !== "string" || title.trim() === "") {
            errors.push("Görev başlığı boş olamaz ve metin olmalıdır.");
        }
    }

    // Açıklama kontrolü
    if (isCreate || description !== undefined) {
        if (typeof description !== "string" || description.trim() === "") {
            errors.push("Görev açıklaması boş olamaz ve metin olmalıdır.");
        }
    }

    // Çalışan kontrolü
    if (isCreate || assignee !== undefined) {
        if (typeof assignee !== "string" || assignee.trim() === "") {
            errors.push("Çalışan adı boş olamaz ve metin olmalıdır.");
        }
    }

    // Öncelik kontrolü
    if (isCreate || priority !== undefined) {
        if (!allowedPriorities.includes(priority)) {
            errors.push("Öncelik low, medium veya high olmalıdır.");
        }
    }

    // Durum kontrolü
    if (status !== undefined) {
        if (isCreate) {
            errors.push("Yeni görevin durumu sunucu tarafından belirlenir.");
        } else if (!allowedStatuses.includes(status)) {
            errors.push("Durum pending, in-progress veya completed olmalıdır.");
        }
    }

    // Boş güncelleme kontrolü
    if (!isCreate && [title, description, assignee, priority, status]
        .every(value => value === undefined)) {
        errors.push("Güncellenecek en az bir alan gönderilmelidir.");
    }

    // Hata kontrolü
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Veri doğrulama hatası.",
            errors: errors
        });
    }

    next();
};

module.exports = validateTask;
