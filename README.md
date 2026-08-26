# Persistent Priority Queue

A persistent priority queue implemented in JavaScript using Node.js and file-based JSON storage.

## Overview

This project implements a priority queue whose state is persisted to a JSON file. Unlike an in-memory priority queue, the queue data remains available after the Node.js process exits.

The implementation supports the following operations:

* `insert`
* `extract_min`
* `extract_max`
* `peek`
* `update`
* `delete`
* `is_empty`

## Priority Convention

A smaller numeric value represents a higher priority.

For example:

* Priority `1` = highest priority
* Priority `5` = medium priority
* Priority `10` = lower priority

When two items have the same priority, the item inserted earlier is selected first.

## Project Structure

```text
.
├── module.js
├── data.json
├── package.json
├── README.md
└── test/
    └── module.test.js
```

## Requirements

* Node.js
* npm

No external database is required.

## Installation

Install the project dependencies:

```bash
npm install
```

## Running the Tests

Run:

```bash
npm test
```

The test suite verifies all required priority queue operations as well as persistence between queue instances.

## Usage

Example:

```javascript
const PriorityQueue = require("./module");

async function main() {
    const queue = new PriorityQueue();

    await queue.insert(5, "Normal task");
    await queue.insert(1, "Urgent task");
    await queue.insert(10, "Low priority task");

    console.log(await queue.peek());

    console.log(await queue.extract_min());

    console.log(await queue.extract_max());

    console.log(await queue.is_empty());
}

main();
```

## Operations

### insert

Adds an item with a priority.

```javascript
await queue.insert(1, "Urgent task");
```

### extract_min

Removes and returns the item with the smallest priority.

```javascript
await queue.extract_min();
```

### extract_max

Removes and returns the item with the largest priority.

```javascript
await queue.extract_max();
```

### peek

Returns the highest-priority item without removing it.

```javascript
await queue.peek();
```

### update

Updates an existing item's priority and value.

```javascript
await queue.update(id, 2, "Updated task");
```

### delete

Deletes an item by its ID.

```javascript
await queue.delete(id);
```

### is_empty

Checks whether the queue contains no items.

```javascript
await queue.is_empty();
```

## Persistence

The queue state is stored in `data.json`.

For example:

```json
[
  {
    "id": 1,
    "priority": 1,
    "value": "Urgent task",
    "created_at": "2026-08-25T00:00:00.000Z"
  }
]
```

Because the queue is stored on disk, the data remains available after the Node.js process exits.

## Implementation Details

The implementation uses an array internally after loading the persisted data from the JSON file.

For `extract_min`, `extract_max`, and `peek`, the queue scans the stored items to find the required item.

The ID is used as a tie-breaker when multiple items have the same priority, ensuring deterministic ordering.

File updates are written through a temporary file before replacing the main data file. This helps reduce the risk of leaving partially written JSON data if a write is interrupted.

## Complexity

Let `n` be the number of items in the queue.

| Operation     | Time Complexity |
| ------------- | --------------: |
| `insert`      |            O(n) |
| `extract_min` |            O(n) |
| `extract_max` |            O(n) |
| `peek`        |            O(n) |
| `update`      |            O(n) |
| `delete`      |            O(n) |
| `is_empty`    |            O(n) |

The O(n) cost includes reading the persistent JSON file and, where necessary, scanning the queue.

A binary heap would provide better asymptotic performance for several operations in an in-memory implementation, typically O(log n) for insertion and extraction and O(1) for peeking. A file-backed implementation was chosen here because persistence was a core requirement of the assignment and file-based storage was explicitly permitted.

## Real-World Use Cases

Priority queues are commonly used in:

1. **Task scheduling** - urgent jobs can be processed before normal jobs.
2. **Customer support systems** - critical issues can receive higher priority.
3. **Operating systems** - processes can be scheduled according to priority.
4. **Network systems** - important traffic can be processed before lower-priority traffic.
5. **Graph algorithms** - algorithms such as Dijkstra's shortest-path algorithm use priority queues to select the next lowest-cost node.

## Testing

The project includes automated tests using Jest.

The test suite covers:

* insertion
* minimum extraction
* maximum extraction
* peeking
* updating
* deletion
* empty queue detection
* non-empty queue detection
* persistence between queue instances

Run the complete test suite with:

```bash
npm test
```
