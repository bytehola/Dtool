---
source: https://www.u-tools.cn/docs/api-reference/simulate.html
retrieved_at: 2026-12-17
---

# 模拟操作 [​](#模拟操作)

uTools 提供模拟用户键盘和鼠标操作的 API，可用于自动执行基础的键盘和鼠标操作。

## `utools.simulateKeyboardTap(key[, ...modifiers])` [​](#utools-simulatekeyboardtap-key-modifiers)

模拟键盘按键操作。

### 类型定义 [​](#类型定义)

ts

```
function simulateKeyboardTap(key: string, ...modifiers: string[]): void;
```

### 参数 [​](#参数)

*   `key`：要模拟的按键。
*   `modifiers`：要模拟的修饰键，要模拟的修饰键，可传入多个，例如 `shift`、`ctrl`、`alt`、`command`。

### 示例 [​](#示例)

js

```
// 模拟键盘敲击 Enter
utools.simulateKeyboardTap("enter");
// windows linux 模拟粘贴
utools.simulateKeyboardTap("v", "ctrl");
// macOS 模拟粘贴
utools.simulateKeyboardTap("v", "command");
// 模拟 Ctrl + Alt + A
utools.simulateKeyboardTap("a", "ctrl", "alt");
```

## `utools.simulateMouseMove(x, y)` [​](#utools-simulatemousemove-x-y)

模拟鼠标移动到指定屏幕坐标。

### 类型定义 [​](#类型定义-1)

ts

```
function simulateMouseMove(x: number, y: number): void;
```

### 参数 [​](#参数-1)

*   `x`：鼠标位置距离屏幕左侧的坐标，单位为物理像素。
*   `y`：鼠标位置距离屏幕顶部的坐标，单位为物理像素。

### 示例 [​](#示例-1)

js

```
// 将鼠标移动到距离屏幕左侧 50 像素、顶部 50 像素的位置
utools.simulateMouseMove(50, 50);
```

## `utools.simulateMouseClick(x, y)` [​](#utools-simulatemouseclick-x-y)

模拟鼠标左键单击。

### 类型 [​](#类型)

ts

```
function simulateMouseClick(x: number, y: number): void;
```

### 参数 [​](#参数-2)

*   `x`：鼠标位置距离屏幕左侧的坐标，单位为物理像素。
*   `y`：鼠标位置距离屏幕顶部的坐标，单位为物理像素。

### 示例 [​](#示例-2)

js

```
// 在距离屏幕左侧 100 像素、顶部 100 像素的位置单击
utools.simulateMouseClick(100, 100);
```

## `utools.simulateMouseDoubleClick(x, y)` [​](#utools-simulatemousedoubleclick-x-y)

模拟鼠标左键双击。

### 类型定义 [​](#类型定义-2)

ts

```
function simulateMouseDoubleClick(x: number, y: number): void;
```

### 参数 [​](#参数-3)

*   `x`：鼠标位置距离屏幕左侧的坐标，单位为物理像素。
*   `y`：鼠标位置距离屏幕顶部的坐标，单位为物理像素。

### 示例 [​](#示例-3)

js

```
// 在距离屏幕左侧 100 像素、顶部 100 像素的位置双击
utools.simulateMouseDoubleClick(100, 100);
```

## `utools.simulateMouseRightClick(x, y)` [​](#utools-simulatemouserightclick-x-y)

模拟鼠标右键单击。

### 类型定义 [​](#类型定义-3)

ts

```
function simulateMouseRightClick(x: number, y: number): void;
```

### 参数 [​](#参数-4)

*   `x`：鼠标位置距离屏幕左侧的坐标，单位为物理像素。
*   `y`：鼠标位置距离屏幕顶部的坐标，单位为物理像素。

### 示例 [​](#示例-4)

js

```
// 在距离屏幕左侧 100 像素、顶部 100 像素的位置右键单击
utools.simulateMouseRightClick(100, 100);
```