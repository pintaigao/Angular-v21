### 引入 signal 解决了什么 / What problems Signals solve
手动同步问题：filteredList、count 这类派生状态不再手动更新。
Manual sync issue: derived state like filteredList/count no longer needs manual updates.
过度检查问题：不再依赖“全局扫一遍”才能更新 UI。
Over-checking issue: UI updates don’t rely on broad global checks.
可预测性问题：依赖关系显式（读取了哪个 signal 就依赖哪个）。
Predictability issue: dependency graph is explicit (read a signal => depend on it).
本地状态样板问题：很多场景不必用 Subject/BehaviorSubject 造流。
Boilerplate issue for local state: many cases no longer need Subject/BehaviorSubject.

### 以前写法的痛点 / Pain points of old style
容易漏更新（改了 tasks 忘了改 doneCount）。
Easy to miss updates (changed tasks, forgot doneCount).
getter/模板里重复计算，性能和行为不稳定。
Repeated recomputation in getters/templates, less stable performance/behavior.
本地状态也被迫“RxJS化”导致复杂度上升。
Local state often became unnecessarily RxJS-heavy.

### 初衷 / Original intent
给 Angular 一个现代、细粒度、可组合的响应式状态模型。
Provide Angular with a modern, fine-grained, composable reactive state model.
降低本地状态复杂度，同时与 RxJS/NgRx 共存。
Reduce local-state complexity while coexisting with RxJS/NgRx.
为更少依赖 Zone 的更新模型铺路（更可控性能）。
Enable a less Zone-dependent update model (more controllable performance).

### Observable 是什么 / What is Observable
Observable 是“随时间推送数据的容器”，不是一次性返回值。
An Observable is a “time-based data producer,” not a one-time returned value.

它可以发出 0..N 个值，并且有三种信号：next（数据）、error（错误）、complete（完成）。
It can emit 0..N values with three channels: next (data), error, and complete.

### 和 Promise 的核心区别 / Core differences vs Promise

Promise 只会 resolve/reject 一次；Observable 可以连续发多次。
Promise resolves/rejects once; Observable can emit many times.
Promise 创建后通常就开始执行；Observable 默认是惰性的，subscribe() 才开始。
Promise usually starts immediately; Observable is lazy and starts on subscribe().
Promise 组合能力有限；Observable 有大量操作符（map, filter, switchMap, debounceTime, catchError）。
Promise has limited composition; Observable has rich operators (map, filter, switchMap, debounceTime, catchError).
Promise 取消麻烦；Observable 通过 unsubscribe 天然支持取消。
Promise cancellation is awkward; Observable supports cancellation via unsubscribe.
在 Angular 里哪里用 / Where it’s used in Angular

HttpClient 返回 Observable。
HttpClient returns Observable.
表单输入流、路由参数流、事件流（搜索、防抖、取消旧请求）常用 Observable。
Form input streams, route param streams, and event streams (search/debounce/cancel old requests) commonly use Observable.
NgRx（effects/selectors/action flow）是 RxJS 思维体系。
NgRx (effects/selectors/action flow) is built on RxJS thinking.
