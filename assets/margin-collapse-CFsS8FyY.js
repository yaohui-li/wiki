var e=`# 【CSS体系】外边距折叠

## 引言

在 CSS 中，相邻的外边距有时会发生重叠，这个现象叫做**margin‑collapse（外边距折叠）**，很多开发者认为它是 CSS 的一个坑。

举一个经典兄弟元素示例：

\`\`\`html
<style>
  p {
    margin-top: 24px;
    margin-bottom: 24px;
  }
</style>
<p>第一段</p>
<p>第二段</p>
\`\`\`

::: info 📃 前后对比
预期：两段之间间隔 \`24 + 24 = 48px\`

实际：两个外边距发生合并，最终间隔只有 **24px**。
:::

这个现象看着简单，但实际开发中，经常遇到“本该折叠却没折叠、不该折叠却折叠了”的诡异情况。只要吃透背后规则，就不再会被它迷惑 ✨。

## 规则1：只有垂直外边距会发生折叠

CSS 规范设计之初，CSS 的定位不是做网页布局，而是用来排版标题、段落这类文本内容，因此**只定义了垂直方向（上下）margin折叠，水平左右margin永远不会折叠**。

示例，行内块的左右margin不会合并：

\`\`\`
<p>P1</p>
<p>P2</p>
\`\`\`

\`\`\`
p {
  display: inline-block;
  margin-left: 24px;
  margin-right: 24px;
}
\`\`\`

::: tip 拓展
CSS可以修改书写模式 \`writing-mode\`，改变块流动方向后，折叠方向也会跟着变化。
:::

## 规则2：只有彼此相邻的元素才会折叠

很多人会用 \`<br/>\` 换行标签去拉开两个块元素的距离：

\`\`\`
<style>
p {
  margin-top:32px;
  margin-bottom:32px;
}
</style>
<p>第一段</p>
<br/>
<p>第二段</p>
\`\`\`

\`<br/>\` 是看不见的空标签，但只要两个margin中间存在任意DOM元素，就会阻断折叠。

> 例外：如果中间这个元素被脱离文档流（\`position:absolute\`），则不产生阻断效果，margin依旧折叠。

> 核心条件：DOM上，margin必须直接互相“挨着”，中间没有实体内容、border、padding、元素节点。

## 规则3：外边距取较大的值生效

当相邻margin大小不一致时，**取两者中数值更大的那一个作为最终间距**。

例：上元素\`margin-bottom:72px\`，下元素\`margin-top:24px\`。
最终两者之间的间距 = \`72px\`，不是相加。

## 规则4：嵌套并不能阻止外边距折叠

这是最容易踩坑的父子margin塌陷。

\`\`\`
<style>
p {
  margin-top:48px;
  margin-bottom:48px;
}
</style>
<div>
  <p>第一段</p>
</div>
<p>第二段</p>
\`\`\`

即使 p 被包裹在 div 父容器里面，子元素的 margin 依然会穿透父容器向外折叠。

::: tip 重要认知误区：
margin 的设计目的，是控制**兄弟元素之间的距离**，而不是控制子元素和父盒子内壁的距离；父子之间的内部间隙，应该优先使用\`padding\`。

子元素的margin会发生“转移”，相当于直接作用到父容器身上。
:::

只有当两个margin不能互相接触，折叠才会停止，下面三种阻断方式：

### 场景1：padding / border 阻断折叠

把\`padding\`或者\`border\`想象成一堵墙，挡在两个margin中间，margin碰不到一起，折叠就失效。
哪怕仅仅 \`border:1px solid transparent\`，也可以阻止父子margin塌陷。

::: warning 注意
只作用对应一侧！父盒子设置\`padding-top\`只会阻断上方margin，不会影响下方margin的折叠。
:::

### 场景2：内部存在空白空间阻断折叠

父容器设置固定高度，子元素和父容器底部之间留出空余空间，这一侧margin就不能穿透折叠。

::: tip 按边生效
父盒子设置height，只会阻断子元素向下的margin，子元素向上margin依然可能发生折叠。
:::

### 场景3：滚动容器阻断折叠

\`overflow\`属性会生成滚动容器，margin无法跨越滚动容器边界进行折叠。

## 规则5：同向外边距同样会折叠

前面例子都是一个的\`margin-bottom\`和另一个\`margin-top\`（方向相反）。
**父子元素同方向margin也会折叠（子margin-top与父margin-top）**。

\`\`\`
<style>
.parent {
  margin-top:72px;
}
.child {
  margin-top:24px;
}
</style>
<div class="parent">
  <p class="child">第一段</p>
</div>
\`\`\`

子元素的\`margin-top\`会被父容器margin“吸收合并”，依旧取最大值72px。

### 真实业务坑示例

\`\`\`
<section class="blue">
  <p>第一段</p>
</section>
<section class="pink">
  <p>第二段</p>
</section>
\`\`\`

\`\`\`
.blue { background-color: lightblue; }
.pink { background-color: lightpink; }
p { margin-top:32px; }
\`\`\`

开发者的预期：32px是section盒子内部，p距离盒子顶部的内边距。
实际现象：section没有设置margin，它的\`margin-top:0px\`，0px是可以参与折叠的，于是子p的\`32px\`margin直接穿透section，跑到两个section盒子外面。

✅ 解决：给父容器设置 \`display: flow-root;\`，创建BFC，锁住盒子边界，阻止margin穿透。

## 规则6：超过两个外边距也可以一起折叠

margin折叠不限于仅仅两个margin，多个margin可以合并为同一个间距。

\`\`\`
<header>
  <h1>My Project</h1>
</header>
<section>
  <p>Hello World</p>
</section>
\`\`\`

\`\`\`
header { margin-bottom:10px; }
header h1 { margin-bottom:20px; }
section { margin-top:30px; }
section p { margin-top:40px; }
\`\`\`

header与section之间，一共有4个margin参与折叠：

1. header的margin-bottom：10px
2. h1子元素margin-bottom：20px（穿透父header合并）
3. section的margin-top：30px
4. p子元素margin-top：40px（穿透父section合并）

全部折叠后，取最大值 **40px**，作为header与section之间的最终间距。

## 规则7：负外边距的折叠逻辑

负margin可以缩小元素间距，甚至让元素互相重叠。

1. **两个都为负margin**：取数值更小（负的更多）的值作为最终间距。
   例：\`-75px\` 和 \`-25px\`，最终间距为 \`-75px\`，两个元素重叠75px。
2. **一正一负margin**：两个数值直接相加。
   例：\`+25px\` 和 \`-25px\`，\`25 + (-25) = 0\`，间距抵消。

> 小技巧：旧项目维护中，无法修改原有组件样式，可以用反向负margin抵消掉多余margin；但优先直接清除原margin，负margin抵消只是兜底hack方案。

## 规则8：同时存在多个正负外边距的计算算法

当**3个及以上margin同时参与折叠，既有正数又有负数**，算法步骤：

1. 找出所有margin里面**最大的正数**
2. 找出所有margin里面**最小的负数（负得最多）**
3. 将两个数字相加，得到最终真实margin

示例：最大正\`30px\`，最大负\`-20px\`，最终间距 = \`30 + (-20) = 10px\`。

## 规则9：仅普通文档流会发生外边距折叠

margin折叠**只发生在普通文档流（flow layout）块级元素**。

下面这些布局模式，margin**永远不会折叠**：

- Flex布局、Grid布局的子项
- 浮动元素 \`float\`
- 绝对定位 \`position: absolute / fixed\`

> 建议：Flex / Grid布局中，优先使用\`gap\`属性代替margin做间隙，完全避开margin折叠带来的各种问题。

## 总结

### 触发外边距折叠全部必要条件

1. 处于普通文档流（非flex、grid、float、absolute）
2. 块级block元素
3. **垂直方向margin**
4. margin在DOM上可以直接互相接触（中间无border、padding、实体DOM元素）
5. 处于同一个BFC容器内

### 阻断折叠的手段

1. 父容器添加 \`border\` / \`padding\`
2. 父容器 \`display: flow-root;\`（推荐，无副作用，创建BFC）
3. 父容器 \`overflow: auto/hidden\`（副作用：会裁剪溢出内容）
4. 父设置固定高度，隔开margin
5. 改为 flex / grid，使用 gap

> 面试加分理解：margin折叠不是bug，CSS最初为长文本段落排版设计，让连续段落之间只保留一份间距。

\`\`\`

\`\`\`
`;export{e as default};