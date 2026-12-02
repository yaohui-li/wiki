var e=`# 【CSS体系】BFC 块级格式化上下文

## 一、BFC 是什么

BFC 全称 **Block Formatting Context，块级格式化上下文**。
它是 CSS 页面渲染时一块**独立、隔离的布局区域**，区域内部的布局规则不会影响区域外面的元素，外部布局也不会干扰内部。

简单理解：BFC 就是一个布局“结界”。

- 根元素 \`<html>\` 默认就自带一个 BFC（页面最顶层BFC）
- 在普通文档流里，块盒子的排版、浮动交互、margin 折叠都在 BFC 规则下发生

::: tip 💡 简短定义
BFC 是普通流中块盒子布局发生的区域，同时规定浮动元素如何和其他元素交互。
:::

## 二、BFC 的布局规则

1. BFC 内部的块元素，**垂直方向依次排列**；
2. 同一个 BFC 内，相邻块元素的**垂直 margin 会折叠（外边距合并）**；
3. BFC 内每个盒子的左外边距，紧贴包含块的左边（LTR 书写模式）；
4. **BFC 区域不会和外部浮动元素重叠**；
5. 计算 BFC 高度时，内部浮动元素也会参与高度计算（可以清除浮动塌陷）；
6. BFC 是独立隔离区域，内部元素不会跑到外部，外部也不会侵入内部。

## 三、触发（创建）BFC 的条件

满足下面任意一条，元素就会生成新 BFC：

1. 根元素 \`<html>\`
2. \`float\` 不为 \`none\`（左浮动、右浮动）
3. \`position: absolute / fixed\`（绝对、固定定位）
4. \`display: inline-block\`
5. \`display: flow-root\` ✅【现代推荐，无副作用，专门用来新建BFC】
6. \`overflow\` 值不为 \`visible\`：\`hidden / auto / scroll\`（⚠️ 副作用：溢出内容会被裁剪）
7. 表格相关：\`table-cell\`、\`table-caption\`
8. 弹性容器、网格容器（\`display:flex / grid\` 会生成 FFC / GFC，**不是BFC**，这个面试高频坑）

> ✅ 对比小结
>
> - \`overflow:hidden\`：老方案，会裁剪溢出内容，有副作用
> - \`display:flow-root\`：新标准，**只创建BFC，没有额外副作用**，语义清晰，优先使用

## 四、BFC 的三大核心作用

### 作用1：清除浮动，解决父元素高度塌陷

子元素全部浮动后，脱离普通流，父盒子高度变成 0（高度塌陷）。
把父容器变成 BFC，计算高度时会把浮动子元素算进去，自动撑起高度，达到清除浮动效果。

> 和 \`clear:both\` 的区别：
> \`clear:both\` 是让元素自身不和前面浮动元素并排；BFC 是容器本身包含内部浮动。

### 作用2：BFC 不和外部浮动盒子重叠，实现两栏自适应布局

左边固定宽度浮动，右边内容容器开启BFC，右边区域会自动避开浮动元素，自动自适应剩余宽度，经典两栏布局方案。

### 作用3：阻断外边距折叠（margin-collapse）

::: warning ⚠️ 重点误区
同一个BFC内部，margin依然会折叠；只有把两个元素放到不同BFC，才能阻断折叠。
父子margin塌陷、兄弟margin合并，都可以通过包裹一层BFC容器隔开。
:::

## 五、实战案例代码

### 案例1：解决浮动高度塌陷（BFC包裹浮动）

\`\`\`
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<style>
  .parent {
    /* 开启BFC，撑起浮动子元素高度 */
    display: flow-root;
    background: #eee;
  }
  .child {
    float: left;
    width: 100px;
    height: 100px;
    background: skyblue;
  }
</style>
</head>
<body>
  <div class="parent">
    <div class="child"></div>
  </div>
</body>
</html>
\`\`\`

> 如果不开启BFC，parent高度为0，背景灰色看不到。

### 案例2：两栏自适应布局（BFC不和浮动重叠）

\`\`\`
<style>
  .left {
    float: left;
    width: 150px;
    height: 200px;
    background: #42b983;
  }
  .right {
    /* 开启BFC，自动避开左侧浮动 */
    display: flow-root;
    height: 200px;
    background: #666;
    color: #fff;
  }
</style>
<div class="left">左侧固定浮动</div>
<div class="right">右侧自适应，BFC区域不会和浮动重叠</div>
\`\`\`

### 案例3：阻断父子margin折叠

\`\`\`
<style>
  .wrap {
    /* 新建BFC，隔离内部子元素margin和外部 */
    display: flow-root;
    background: #eee;
  }
  .box {
    margin-top: 30px;
    width:100px;
    height:100px;
    background: orange;
  }
</style>
<div class="wrap">
  <div class="box"></div>
</div>
\`\`\`

> 不包BFC时，子元素 \`margin-top\` 会穿透父容器，跑到外层去。

## 六、常见误区

1. ❌ 误区：BFC内部margin不会折叠
   ✅ 正确：**同一个BFC内部，垂直margin依然折叠；跨BFC才阻断折叠**
2. ❌ 误区：\`display:flex\` 是BFC
   ✅ 正确：flex 生成 FFC（弹性格式化上下文）、grid 生成 GFC（网格格式化上下文），不属于BFC，它们内部不会发生margin折叠
3. ❌ 误区：只要设置overflow:hidden就万能
   ✅ 正确：overflow:hidden会裁剪超出容器的内容，有副作用；单纯为了BFC优先 flow-root
4. ❌ 误区：BFC可以阻止水平margin折叠
   ✅ 正确：margin折叠本身只发生在垂直方向，水平margin本来就不会折叠，和BFC无关

## 七、补充：其他格式化上下文

- **BFC**：块级格式化上下文，普通块盒子布局
- **FFC**：Flex Formatting Context，弹性格式化上下文，display:flex
- **GFC**：Grid Formatting Context，网格格式化上下文，display:grid
- **IFC**：Inline Formatting Context，行内格式化上下文，行内文本排版

## 八、总结

BFC 是独立的块级布局区域，html 根节点自带 BFC；

触发方式推荐 \`display:flow-root\`，无副作用；

三大作用：①包含浮动，解决高度塌陷；②不和浮动重叠，做自适应两栏；③跨 BFC 阻断 margin 折叠；

重点记住：同 BFC 内垂直 margin 依旧折叠，flex/grid 不是 BFC。
`;export{e as default};