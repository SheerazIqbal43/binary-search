
export const ARRAY_PSEUDOCODE = [
  "function binarySearch(arr, target):",
  "  low = 0",
  "  high = arr.length - 1",
  "  while low <= high:",
  "    mid = floor((low + high) / 2)",
  "    if arr[mid] == target:",
  "      return mid // Found",
  "    else if arr[mid] < target:",
  "      low = mid + 1 // Search right",
  "    else:",
  "      high = mid - 1 // Search left",
  "  return -1 // Not found",
];

export const LINKED_LIST_PSEUDOCODE = [
  "function binarySearch(head, target):",
  "  startNode = head",
  "  endNode = null",
  "  do:",
  "    slow = startNode",
  "    fast = startNode",
  "    // Find middle of current list segment",
  "    while fast != endNode and fast.next != endNode:",
  "      slow = slow.next",
  "      fast = fast.next.next",
  "    // slow is now the middle node",
  "    if slow.value == target:",
  "      return slow // Found",
  "    else if slow.value < target:",
  "      startNode = slow.next // Search right",
  "    else:",
  "      endNode = slow // Search left",
  "  while endNode != startNode",
  "  return null // Not found",
];

export const THEORY_CONTENT = {
  array: {
    title: "Binary Search on an Array",
    description: "Binary search on a sorted array is highly efficient because it allows for direct O(1) time access to any element using its index. The algorithm repeatedly divides the search interval in half. If the value of the search key is less than the item in the middle of the interval, it narrows the interval to the lower half. Otherwise, it narrows it to the upper half. This process continues until the value is found or the interval is empty.",
    complexity: "Time Complexity: O(log n)"
  },
  'linked-list': {
    title: "Binary Search on a Singly Linked List",
    description: "Binary search is impractical on a standard singly linked list. The core advantage of binary search—jumping to the middle element in O(1) time—is lost. To find the middle element of a linked list, one must traverse it from the start, which takes O(n) time. Performing this traversal at each step of the search results in a much slower algorithm. This visualization demonstrates this inefficiency by showing the traversal needed to find the midpoint in each iteration.",
    complexity: "Time Complexity: O(n log n)"
  }
};
