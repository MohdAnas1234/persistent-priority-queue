const fs = require("fs").promises;
const path = require("path");

class PriorityQueue {
    constructor(filePath = path.join(__dirname, "data.json")) {
        this.filePath = filePath;
    }

    /**
     * Read queue data from the persistent JSON file.
     */
    async _readData() {
        try {
            const data = await fs.readFile(this.filePath, "utf8");

            if (!data.trim()) {
                return [];
            }

            const queue = JSON.parse(data);

            if (!Array.isArray(queue)) {
                throw new Error("Queue data must be an array.");
            }

            return queue;
        } catch (error) {
            if (error.code === "ENOENT") {
                await this._writeData([]);
                return [];
            }

            if (error instanceof SyntaxError) {
                throw new Error("Queue storage contains invalid JSON.");
            }

            throw error;
        }
    }

    /**
     * Write queue data to the persistent JSON file.
     */
    async _writeData(queue) {
        const temporaryFile = `${this.filePath}.tmp`;

        await fs.writeFile(
            temporaryFile,
            JSON.stringify(queue, null, 2),
            "utf8"
        );

        // Rename is used after writing the complete temporary file.
        // This reduces the chance of leaving a partially written
        // queue file if the process is interrupted.
        await fs.rename(temporaryFile, this.filePath);
    }

    /**
     * Validate priority.
     *
     * Smaller number = higher priority.
     */
    _validatePriority(priority) {
        if (!Number.isInteger(priority)) {
            throw new TypeError("Priority must be an integer.");
        }
    }

    /**
     * Validate item ID.
     */
    _validateId(id) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new TypeError("ID must be a positive integer.");
        }
    }

    /**
     * INSERT
     *
     * Add a new item to the priority queue.
     */
    async insert(priority, value) {
        this._validatePriority(priority);

        const queue = await this._readData();

        const nextId =
            queue.length === 0
                ? 1
                : Math.max(...queue.map((item) => item.id)) + 1;

        const item = {
            id: nextId,
            priority,
            value,
            created_at: new Date().toISOString()
        };

        queue.push(item);

        await this._writeData(queue);

        return item;
    }

    /**
     * EXTRACT_MIN
     *
     * Remove and return the item with the smallest priority.
     *
     * If priorities are equal, the item inserted first is selected.
     */
    async extract_min() {
        const queue = await this._readData();

        if (queue.length === 0) {
            return null;
        }

        let minIndex = 0;

        for (let i = 1; i < queue.length; i++) {
            if (
                queue[i].priority < queue[minIndex].priority ||
                (
                    queue[i].priority === queue[minIndex].priority &&
                    queue[i].id < queue[minIndex].id
                )
            ) {
                minIndex = i;
            }
        }

        const [item] = queue.splice(minIndex, 1);

        await this._writeData(queue);

        return item;
    }

    /**
     * EXTRACT_MAX
     *
     * Remove and return the item with the largest priority.
     *
     * If priorities are equal, the item inserted first is selected.
     */
    async extract_max() {
        const queue = await this._readData();

        if (queue.length === 0) {
            return null;
        }

        let maxIndex = 0;

        for (let i = 1; i < queue.length; i++) {
            if (
                queue[i].priority > queue[maxIndex].priority ||
                (
                    queue[i].priority === queue[maxIndex].priority &&
                    queue[i].id < queue[maxIndex].id
                )
            ) {
                maxIndex = i;
            }
        }

        const [item] = queue.splice(maxIndex, 1);

        await this._writeData(queue);

        return item;
    }

    /**
     * PEEK
     *
     * Return the highest-priority item without removing it.
     */
    async peek() {
        const queue = await this._readData();

        if (queue.length === 0) {
            return null;
        }

        let minIndex = 0;

        for (let i = 1; i < queue.length; i++) {
            if (
                queue[i].priority < queue[minIndex].priority ||
                (
                    queue[i].priority === queue[minIndex].priority &&
                    queue[i].id < queue[minIndex].id
                )
            ) {
                minIndex = i;
            }
        }

        return queue[minIndex];
    }

    /**
     * UPDATE
     *
     * Update the priority and value of an existing item.
     */
    async update(id, priority, value) {
        this._validateId(id);
        this._validatePriority(priority);

        const queue = await this._readData();

        const index = queue.findIndex((item) => item.id === id);

        if (index === -1) {
            return null;
        }

        queue[index] = {
            ...queue[index],
            priority,
            value
        };

        await this._writeData(queue);

        return queue[index];
    }

    /**
     * DELETE
     *
     * Delete an item by ID.
     */
    async delete(id) {
        this._validateId(id);

        const queue = await this._readData();

        const index = queue.findIndex((item) => item.id === id);

        if (index === -1) {
            return null;
        }

        const [deletedItem] = queue.splice(index, 1);

        await this._writeData(queue);

        return deletedItem;
    }

    /**
     * IS_EMPTY
     *
     * Return true when the queue contains no items.
     */
    async is_empty() {
        const queue = await this._readData();

        return queue.length === 0;
    }
}

module.exports = PriorityQueue;