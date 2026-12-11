# Rasyiqi Android UI/UX & Resource Craft Specification

> **"Mobile craft is defined by thumb ergonomics, edge-to-edge aesthetics, tactile haptics, and ruthless battery & RAM hygiene."**

This document is the official specification for the **Android UI/UX and Resource Engineering** standard within the Rasyiqi ecosystem. This standard ensures that the Android apps built are not only classy (*anti-slop*), ergonomic, and intuitive, but also ultra-light, battery-frugal, and run smoothly (60/120 FPS) on low-end Android devices (2–3 GB RAM).

---

## 1. Rasyiqi Android UI/UX Design Philosophy

```mermaid
graph TD
    Android["📱 Rasyiqi Android UI/UX Standard"]
    Android --> UX["🖐️ 1. Thumb-Zone Ergonomics<br/>(Actions in Bottom 60%, Tap Target ≥48dp)"]
    Android --> Visual["🎨 2. Edge-to-Edge & Swiss Density<br/>(Transparent System Bars, Full-Edge Containers)"]
    Android --> Gestures["👆 3. Mobile Interaction & Gesture Patterns<br/>(Drawer, Swipe, Long Press, Horizontal Snap, Collapse/Expand)"]
    Android --> Motion["⚡ 4. Haptics & Fluid Motion<br/>(Micro-Vibration, Spring Physics)"]
    Android --> Res["🔋 5. Ruthless Resource Hygiene<br/>(RAM <80MB, Anti-LMK, WorkManager)"]
```

---

## 2. Thumb-Zone Ergonomics (One-Handed Navigation)

Modern smartphone screens average 6.5–6.8 inches. The human thumb can only naturally reach the lower area:

### A. The 60% Bottom Rule
1. **Primary Actions Must Be at the Bottom**:
   - The main button (*Primary CTA*), filters, selector tabs, and primary navigation must be placed in the bottom 60% of the screen.
   - Do not place crucial confirmation buttons or frequently used navigation in the top-left corner (hard to reach without using two hands).
2. **Bottom-Sheet Over Dialog**:
   - Replace the centered modal pop-up dialog with a **Modal Bottom Sheet** (`ModalBottomSheet` in Jetpack Compose or BottomSheetDialogFragment).
   - Easy to open, drag, and close with a thumb swipe (*swipe-to-dismiss*).
3. **Minimum Tap Target Size**:
   - Every touch element must have a physical size of at least **$48 \times 48\text{ dp}$** with touch target expansion, preventing misclicks.

---

## 3. Edge-to-Edge (Full-Bleed) Layout & Visual Density

### A. True Edge-to-Edge (`enableEdgeToEdge`)
Modern apps must not show solid black/white status bars or navigation bars that cut across the screen like old apps:
- **Through System Bars**: App content must be drawn through to behind the *status bar* and *gesture navigation bar* (`enableEdgeToEdge()` in `ComponentActivity`).
- **Correct Inset Handling**: Use `WindowInsetsCompat` or `Modifier.windowInsetsPadding(WindowInsets.safeDrawing)` so text or interactive buttons are not covered by the punch-hole camera or the bottom navigation gesture line.

### B. Full-Edge Containers & Proportional Corners
- On Android, avoid placing small floating cards with thick side margins (`margin = 24dp`) and giant rounded corners (`rounded = 32dp`). That pattern narrows reading space.
- Use **Full-Edge** containers with a thin separator line (*hairline divider* 1dp, color `neutral-200 dark:neutral-800`), minimal corners (`rounded-sm` / 4–8dp), and compact data density.

---

## 4. Signature Mobile Interaction & Gesture Patterns (Mobile-Native)

A mobile interface is not just a shrunken web view; mobile lives on **thumb interaction and tactile gestures**:

```mermaid
graph TD
    Gestures["👆 Signature Mobile Gesture & Interaction Patterns"]
    Gestures --> Drawer["🗂️ 1. Drawer & Bottom Sheet<br/>(Pill Handle, Snap Points, Swipe-to-Dismiss)"]
    Gestures --> Swipe["↔️ 2. Swipe-to-Action<br/>(Left: Destructive/Delete, Right: Edit/Pin)"]
    Gestures --> LongPress["⏱️ 3. Long Press & Haptic<br/>(Multi-Select, Peek Preview, Haptic Trigger)"]
    Gestures --> HScroll["📜 4. Horizontal Scroll & Snap<br/>(Chip Filter, Snap Alignment, Edge Fade Mask)"]
    Gestures --> Collapse["📐 5. Collapse & Expanded<br/>(Collapsing Top Bar, Scroll-Aware FAB, Accordion)"]
    Gestures --> Pull["🔄 6. Pull-to-Refresh & Bounce<br/>(Elastic Overscroll, Spring Physics)"]
```

### A. Drawer & Modal Bottom Sheet (Not a Centered Pop-Up Dialog)
*(See the Vue 3 reference implementation in [`BottomSheet.vue`](../assets/BottomSheet.vue))*

1. **Pill Handle Indicator**:
   - Every bottom sheet must have a drag handle indicator at the top center (`w-10 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700 mx-auto mt-2 mb-3`) as a visual affordance that the panel can be dragged or swiped.
2. **Snap Points & Physics**:
   - Provide measured snap points:
     - *Peek state*: 35–40% of screen height (to preview details/quick actions).
     - *Expanded state*: 85–90% of screen height (for forms or long lists).
   - Closing the bottom sheet must support swipe-down to dismiss with a velocity threshold and spring physics.
3. **Modal Drawer for Navigation Hierarchy**:
   - Use a left-side *Navigation Drawer* for navigation between main modules in feature-rich apps, draggable with an edge drag from the left screen edge.

### B. Swipe Gestures (Fast Row Actions & Natural Navigation)
1. **Swipe-to-Action on List Rows**:
   - Provide instant actions when a row is swiped horizontally:
     - **Swipe Left (Destructive / Hard Action)**: Reveals a rose-red background (`bg-rose-600`), a white trash icon, and the short label "Delete". Triggers a haptic warning when the threshold is crossed (>40% of item width).
     - **Swipe Right (Constructive / Primary)**: Reveals an emerald-green background (`bg-emerald-600`), a check or pin icon, and the short label "Done" / "Pin".
2. **Threshold Resistance & Snap Back**:
   - If the swipe is released before the trigger threshold (<35%), the row must automatically snap back with a spring to its original position without triggering an accidental action.
3. **Edge-Swipe Predictive Back**:
   - Fully support the OS-native back gesture (Android 14+ Predictive Back) from the left/right screen edge without cutting into a component's internal swipe area.

### C. Long Press (Contextual Actions & Tactile Multi-Select)
1. **Fast Multi-Select Trigger**:
   - Long press (350ms–500ms) on a list item automatically enables multi-select mode, showing checkboxes on all rows and a contextual action toolbar above/below.
2. **Timely Haptic Feedback**:
   - Long press **must** produce an instant haptic jolt (`HapticFeedbackType.LongPress`) exactly when the duration threshold is met, giving physical confirmation before the finger is released.
3. **Peek & Pop Preview**:
   - Long press on an image card, transfer receipt, or document to show a temporary floating preview window (*floating peek modal*). Releasing the finger immediately closes the modal without pressing a 'Close' button.

### D. Horizontal Scroll & Snap (Categories, Filter Chips, & Card Rows)
1. **Horizontal Filter Chips**:
   - Status filters, category tabs, or tags are laid out in one horizontal row (`LazyRow` or `overflow-x-auto`) so they do not consume vertical screen height.
2. **Snap Alignment & Momentum**:
   - When swiped, card/chip elements must stop exactly at their position (scroll snap points / `rememberSnapFlingBehavior`), not float half-cut at the screen edge.
3. **Remove Desktop Scrollbars**:
   - Disable thick scrollbars that break the aesthetic (`scrollbar-none` / `showsHorizontalScrollIndicator = false`).
4. **Edge Fade Gradient Mask**:
   - Apply a gradient fade mask at the right edge (or left when scrolled) to softly tell the user there are more items to swipe.

### E. Collapsible & Expandable (Screen Space Utilization & Data Hierarchy)
1. **Collapsing Top App Bar**:
   - Use the *Large Title to Compact Bar* pattern. When the user scrolls down, the page's large title collapses into a compact toolbar pinned to the top of the screen, maximizing the data reading area.
2. **Scroll-Aware Floating Action Button (FAB)**:
   - The primary floating action button (FAB) automatically collapses to icon-only or slides down when the user scrolls down, and reappears instantly when the scroll direction reverses upward.
3. **Smooth Accordion & Inline Expand**:
   - Long data details are presented in an accordion that can be collapsed/expanded. The chevron arrow rotates smoothly ($180^\circ$) accompanied by a spring-physics height transition with no layout rendering stutter.

### F. Pull-to-Refresh & Tactile Overscroll
1. **Elastic Spring Resistance**:
   - The downward pull from the top of the list (pull-to-refresh) uses elastic spring resistance. The indicator is a minimalist monochrome spinner that rotates smoothly.
2. **False Trigger Protection**:
   - Restrict the refresh trigger to a pure vertical pull at the very top of the list ($Y=0$). Sideways movement or scrolling in the middle of the list must not trigger refresh.

---

## 5. Haptic Feedback & Dynamic Motion (The Interface's Soul)

An interface without physical feedback feels cold and robotic:

1. **Tactile Feedback (Haptic Micro-Vibrations)**:
   - Provide subtle haptic vibration when:
     - Pressing an important action button (*toggle*, *save*, *delete*).
     - Dragging (*slider*, *wheel picker*).
     - Transaction success (two short haptic confirmation taps).
     - Input error / validation (warning haptic).
   - Use `LocalHapticFeedback.current.performHapticFeedback(HapticFeedbackType.LongPress)` or the modern standard `Vibrator` API.
2. **Spring Physics & Predictive Back**:
   - Avoid stiff linear animations. Use spring-physics animations for overscroll, swipe-to-dismiss, and expandable cards.
   - **Support the Predictive Back Gesture** (Android 14+): the user can peek at the previous screen while dragging from the screen edge before releasing the finger.

---

## 6. Ruthless Resource & Battery Hygiene (Android Performance)

On Android, the operating system has a **Low Memory Killer (LMK)**. If an app consumes too much RAM or CPU, Android will immediately kill the app in the background (*background kill*):

```mermaid
graph LR
    RAM["RAM Budget: <80 MB"] --> LMK["LMK Protection (No OOM)"]
    CPU["Render 60/120 FPS"] --> Jank["Zero Dropped Frames"]
    Bat["WorkManager Batched"] --> Battery["Battery Frugal (0 Wake-lock)"]
```

### A. RAM Budget (<60–80 MB Baseline) & Anti-Memory Leak
1. **Do not Leak Context**:
   - Do not store references to an `Activity` or UI `Context` inside a singleton object, static companion, or background thread. Use `applicationContext` if you only need system access.
2. **Lifecycle-Aware Coroutines**:
   - Every background coroutine must be bound to `viewModelScope` or `lifecycleScope`. Never use `GlobalScope`, which keeps running after the screen is closed.
3. **Memory-Frugal Image Management**:
   - Use the Coil / Glide library with a decoding size matching the `ImageView` dimensions (downsampling).
   - Enable `Bitmap.Config.HARDWARE` to render bitmaps directly into GPU memory without duplicating allocation on the RAM heap.
4. **Clean Up Observers & Listeners**:
   - In Jetpack Compose, use `DisposableEffect` to release sensor listeners, GPS updates, or audio players when the composable leaves composition (*unmounted*).

### B. Battery Protection & CPU Load
1. **Do not Poll in the Background**:
   - Do not create repeated `Timer` or `Thread.sleep` loops in a background service to check for new data.
   - Use **Push Notification (FCM)** to trigger data fetching or **WorkManager** with smart constraints (*Constraints: NetworkType.CONNECTED, BatteryNotLow*).
2. **60 / 120 FPS Smooth Scrolling (Zero Frame Drops)**:
   - Heavy computation (formatting dates for thousands of items, financial calculations, regex) **is forbidden to run on the Main UI Thread**. You must use `withContext(Dispatchers.Default)` or `Dispatchers.IO`.
   - In Jetpack Compose, annotate data models with `@Immutable` or `@Stable` so the compiler can perform smart recomposition skipping.
3. **Binary Size Shrinking (R8 & ProGuard)**:
   - Enable `isMinifyEnabled = true` and `isShrinkResources = true` in the release build.
   - Use **Vector Drawable (XML / SVG)** for icons, and avoid shipping giant-resolution PNG/JPEG raster assets. Target APK size below 15 MB.

---

## 7. Android App Release-Readiness Checklist

- [ ] `enableEdgeToEdge()` active with precise inset padding in all orientations.
- [ ] Tap targets for all interactive buttons $\ge 48 \times 48\text{ dp}$.
- [ ] Primary action buttons are within one-handed reach (bottom 60% of screen).
- [ ] Modal bottom sheets use a pill drag handle and support swipe-to-dismiss.
- [ ] Data list rows support swipe-to-action gestures (left: delete/rose-red, right: edit/pin) with spring snap-back.
- [ ] Long press triggers instant haptic micro-vibration and opens contextual actions / multi-select.
- [ ] Horizontal scroll chips include snap alignment and a gradient fade mask at the screen edge without desktop scrollbars.
- [ ] Collapsing headers and scroll-aware FABs slide smoothly (60/120 FPS) in response to scroll direction.
- [ ] Haptic feedback is active on important interactions.
- [ ] Idle RAM is below 80 MB (passes the Android Studio Memory Profiler test).
- [ ] Free of memory leaks (verified via LeakCanary).
- [ ] No background work without WorkManager constraints.
- [ ] Authoritative dark theme (*true neutral/OLED*, not faded gray).
- [ ] Free of raw emoji in visual components (uniform XML vectors required).
