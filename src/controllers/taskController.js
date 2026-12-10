
const { readTasks, writeTasks } = require("../utils/file");

// CREATE - Yeni görev oluşturma
const createTask = async (req, res, next) => {
    try {
        const { title, description, assignee, priority } = req.body;

        const tasks = await readTasks();

        const newId = tasks.length > 0
            ? Math.max(...tasks.map(task => task.id)) + 1
            : 1;

        const newTask = {
            id: newId,
            title,
            description,
            assignee,
            priority,
            status: "pending",
            createdAt: new Date().toISOString(),
            updatedAt: null
        };

        tasks.push(newTask);

        await writeTasks(tasks);

        res.status(201).json({
            success: true,
            message: "Görev başarıyla oluşturuldu.",
            data: newTask
        });

    } catch (error) {
        next(error);
    }
};

// READ ALL - Tüm görevleri listeleme


const getTasks = async (req, res, next) => {
    try {
        const {
            status,
            priority,
            page,
            limit,
            sort,
            order = "asc"
        } = req.query;

        const allowedStatuses = [
            "pending",
            "in-progress",
            "completed"
        ];

        const allowedPriorities = [
            "low",
            "medium",
            "high"
        ];

        const allowedSortFields = [
            "createdAt",
            "priority"
        ];

        const allowedOrders = ["asc", "desc"];

        // 1. QUERY VALIDATION

        if (status !== undefined &&
            !allowedStatuses.includes(status)) {
            const error = new Error(
                "Geçersiz görev durumu."
            );
            error.statusCode = 400;
            return next(error);
        }

        if (priority !== undefined &&
            !allowedPriorities.includes(priority)) {
            const error = new Error(
                "Geçersiz görev önceliği."
            );
            error.statusCode = 400;
            return next(error);
        }

        if (sort !== undefined &&
            !allowedSortFields.includes(sort)) {
            const error = new Error(
                "Sıralama alanı createdAt veya priority olmalıdır."
            );
            error.statusCode = 400;
            return next(error);
        }

        if (!allowedOrders.includes(order)) {
            const error = new Error(
                "Sıralama yönü asc veya desc olmalıdır."
            );
            error.statusCode = 400;
            return next(error);
        }

        // Pagination parametrelerini hazırla
        const isPaginated =
            page !== undefined || limit !== undefined;

        const pageNumber = Number(page ?? 1);
        const limitNumber = Number(limit ?? 10);

        if (
            (page !== undefined && typeof page !== "string") ||
            (limit !== undefined && typeof limit !== "string") ||
            !Number.isSafeInteger(pageNumber) ||
            pageNumber < 1 ||
            !Number.isSafeInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 100 ||
            !Number.isSafeInteger(pageNumber * limitNumber)
        ) {
            const error = new Error(
                "Page pozitif bir tam sayı, limit ise 1-100 arasında bir tam sayı olmalıdır."
            );
            error.statusCode = 400;
            return next(error);
        }

        // 2. READ TASKS

        let tasks = await readTasks();

        // 3. FILTERING

        if (status !== undefined) {
            tasks = tasks.filter(
                task => task.status === status
            );
        }

        if (priority !== undefined) {
            tasks = tasks.filter(
                task => task.priority === priority
            );
        }

        // 4. SORTING

        if (sort === "createdAt") {
            tasks.sort((a, b) => {
                const difference =
                    new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime();

                return order === "asc"
                    ? difference
                    : -difference;
            });
        }

        if (sort === "priority") {
            const priorityValues = {
                low: 1,
                medium: 2,
                high: 3
            };

            tasks.sort((a, b) => {
                const difference =
                    priorityValues[a.priority] -
                    priorityValues[b.priority];

                return order === "asc"
                    ? difference
                    : -difference;
            });
        }

        // 5. PAGINATION

        const totalTasks = tasks.length;

        if (isPaginated) {
            const startIndex =
                (pageNumber - 1) * limitNumber;

            const endIndex =
                startIndex + limitNumber;

            const totalPages =
                Math.ceil(totalTasks / limitNumber);

            tasks = tasks.slice(startIndex, endIndex);

            return res.status(200).json({
                success: true,
                count: tasks.length,
                pagination: {
                    totalTasks,
                    totalPages,
                    currentPage: pageNumber,
                    limit: limitNumber,
                    hasNextPage: pageNumber < totalPages,
                    hasPrevPage:
                        totalPages > 0 && pageNumber > 1
                },
                data: tasks
            });
        }

        // 6. NORMAL RESPONSE

        res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        next(error);
    }
};



// READ BY ID - Görev detayı
const getTaskById = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        const tasks = await readTasks();

        const task = tasks.find(task => task.id === id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Görev bulunamadı."
            });
        }

        res.status(200).json({
            success: true,
            data: task
        });

    } catch (error) {
        next(error);
    }
};

// UPDATE - Görev güncelleme
const updateTask = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        const {
            title,
            description,
            assignee,
            priority,
            status
        } = req.body;

        const tasks = await readTasks();

        const taskIndex = tasks.findIndex(task => task.id === id);

        if (taskIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Görev bulunamadı."
            });
        }

        const updatedTask = {
            ...tasks[taskIndex],
            title: title ?? tasks[taskIndex].title,
            description: description ?? tasks[taskIndex].description,
            assignee: assignee ?? tasks[taskIndex].assignee,
            priority: priority ?? tasks[taskIndex].priority,
            status: status ?? tasks[taskIndex].status,
            updatedAt: new Date().toISOString()
        };

        tasks[taskIndex] = updatedTask;

        await writeTasks(tasks);

        res.status(200).json({
            success: true,
            message: "Görev başarıyla güncellendi.",
            data: updatedTask
        });

    } catch (error) {
        next(error);
    }
};

// DELETE - Görev silme
const deleteTask = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        const tasks = await readTasks();

        const taskIndex = tasks.findIndex(task => task.id === id);

        if (taskIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Görev bulunamadı."
            });
        }

        const deletedTask = tasks[taskIndex];

        tasks.splice(taskIndex, 1);

        await writeTasks(tasks);

        res.status(200).json({
            success: true,
            message: "Görev başarıyla silindi.",
            data: deletedTask
        });

    } catch (error) {
        next(error);
    }
};


const searchTasks = async (req, res, next) => {
    try {
        const { keyword } = req.query;

        // Arama kelimesini doğrula
        if (typeof keyword !== "string" || keyword.trim() === "") {
            const error = new Error(
                "Geçerli bir arama kelimesi gönderilmelidir."
            );

            error.statusCode = 400;

            return next(error);
        }

        // Arama kelimesini normalize et
        const searchKeyword = keyword.trim().toLowerCase();

        // Tüm görevleri oku
        const tasks = await readTasks();

        // Başlık ve açıklama içerisinde ara
        const results = tasks.filter(task => {
            const title = (task.title ?? "").toLowerCase();
            const description = (task.description ?? "").toLowerCase();

            return title.includes(searchKeyword) ||
                   description.includes(searchKeyword);
        });

        // Arama sonuçlarını döndür
        res.status(200).json({
            success: true,
            keyword: searchKeyword,
            count: results.length,
            data: results
        });

    } catch (error) {
        next(error);
    }
};


const getTasksByAssignee = async (req, res, next) => {
    try {
        const { name } = req.params;

        // Çalışan ismini doğrula
        if (typeof name !== "string" || name.trim() === "") {
            const error = new Error(
                "Geçerli bir çalışan adı gönderilmelidir."
            );

            error.statusCode = 400;

            return next(error);
        }

        // Çalışan ismini normalize et
        const assigneeName = name.trim().toLocaleLowerCase("tr-TR");

        // Tüm görevleri oku
        const tasks = await readTasks();

        // Çalışana göre görevleri filtrele
        const results = tasks.filter(task => {
            const assignee = (task.assignee ?? "")
                .trim()
                .toLocaleLowerCase("tr-TR");

            return assignee === assigneeName;
        });

        // Sonuçları döndür
        res.status(200).json({
            success: true,
            assignee: assigneeName,
            count: results.length,
            data: results
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    searchTasks,
    getTasksByAssignee
};