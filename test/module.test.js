const fs = require("fs").promises;
const path = require("path");

const PriorityQueue = require("../module");

const testDataFile = path.join(__dirname, "test-data.json");

describe("Persistent Priority Queue", () => {
    let queue;

    beforeEach(async () => {
        await fs.writeFile(testDataFile, "[]", "utf8");
        queue = new PriorityQueue(testDataFile);
    });

    afterEach(async () => {
        try {
            await fs.unlink(testDataFile);
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }
        }
    });

    test("insert adds an item", async () => {
        const item = await queue.insert(5, "Task A");

        expect(item.priority).toBe(5);
        expect(item.value).toBe("Task A");
        expect(item.id).toBe(1);
    });

    test("extract_min returns the smallest priority", async () => {
        await queue.insert(5, "Task A");
        await queue.insert(1, "Urgent Task");
        await queue.insert(10, "Task C");

        const result = await queue.extract_min();

        expect(result.priority).toBe(1);
        expect(result.value).toBe("Urgent Task");
    });

    test("extract_max returns the largest priority", async () => {
        await queue.insert(5, "Task A");
        await queue.insert(1, "Urgent Task");
        await queue.insert(10, "Task C");

        const result = await queue.extract_max();

        expect(result.priority).toBe(10);
        expect(result.value).toBe("Task C");
    });

    test("peek returns the highest-priority item without removing it", async () => {
        await queue.insert(5, "Task A");
        await queue.insert(1, "Urgent Task");

        const result = await queue.peek();

        expect(result.priority).toBe(1);
        expect(result.value).toBe("Urgent Task");

        expect(await queue.is_empty()).toBe(false);
    });

    test("update changes priority and value", async () => {
        const item = await queue.insert(5, "Task A");

        const updated = await queue.update(
            item.id,
            1,
            "Updated Task"
        );

        expect(updated.priority).toBe(1);
        expect(updated.value).toBe("Updated Task");
    });

    test("delete removes an item", async () => {
        const item = await queue.insert(5, "Task A");

        const deleted = await queue.delete(item.id);

        expect(deleted.value).toBe("Task A");
        expect(await queue.is_empty()).toBe(true);
    });

    test("is_empty returns true for an empty queue", async () => {
        expect(await queue.is_empty()).toBe(true);
    });

    test("is_empty returns false when queue has items", async () => {
        await queue.insert(5, "Task A");

        expect(await queue.is_empty()).toBe(false);
    });

    test("data persists between queue instances", async () => {
        await queue.insert(1, "Persistent Task");

        const newQueue = new PriorityQueue(testDataFile);

        const result = await newQueue.peek();

        expect(result.priority).toBe(1);
        expect(result.value).toBe("Persistent Task");
    });
});