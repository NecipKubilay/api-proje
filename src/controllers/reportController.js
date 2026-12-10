
const { readTasks } = require("../utils/file");

// Tamamlanan görev sayısı
const getCompletedReport = async (req, res, next) => {
    try {
        const tasks = await readTasks();

        const completedTasks = tasks.filter(
            task => task.status === "completed"
        );

        res.status(200).json({
            success: true,
            data: {
                completedTasks: completedTasks.length
            }
        });

    } catch (error) {
        next(error);
    }
};

// Bekleyen görev sayısı
const getPendingReport = async (req, res, next) => {
    try {
        const tasks = await readTasks();

        const pendingTasks = tasks.filter(
            task => task.status === "pending"
        );

        res.status(200).json({
            success: true,
            data: {
                pendingTasks: pendingTasks.length
            }
        });

    } catch (error) {
        next(error);
    }
};

// Genel sistem özeti
const getSummaryReport = async (req, res, next) => {
    try {
        const tasks = await readTasks();

        const totalTasks = tasks.length;

        // Duruma göre görev dağılımı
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

        // Önceliğe göre görev dağılımı
        const priorityCounts = tasks.reduce((acc, task) => {
            if (Object.hasOwn(acc, task.priority)) {
                acc[task.priority]++;
            }

            return acc;
        }, {
            low: 0,
            medium: 0,
            high: 0
        });

        // Tamamlanma oranı
        const completionRate = totalTasks === 0
            ? 0
            : Number(
                ((statusCounts.completed / totalTasks) * 100)
                    .toFixed(2)
            );

        res.status(200).json({
            success: true,
            data: {
                totalTasks,
                statusCounts,
                priorityCounts,
                completionRate
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCompletedReport,
    getPendingReport,
    getSummaryReport
};
