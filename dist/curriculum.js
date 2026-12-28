window.BLOOD_CURRICULUM = {
  chapters: [
    {
      id: "ch0",
      num: 0,
      title: "Day Zero: Programming Primer (Start Here!)",
      subtitle: "Zero experience needed — fully executable examples with live outputs, visual Boxes in Memory, and step-by-step traces.",
      quests: [
        {
          id: "c0-q1",
          chapter: 0,
          title: "Values, Printing & Your First Live Run",
          type: "code",
          runnable: true,
          defaultCall: "demo()",
          minutes: 2,
          xp: 40,
          filename: "first_run.blood",
          examples: [
            {
              title: "Try running a tiny Blood program",
              call: "say_hi()",
              code: `namespace intro

pub fn say_hi() -> u64 {
    // Anything after // is a comment for humans — Blood ignores it!
    println("Welcome to Blood!")
    println("Computers follow instructions top to bottom.")
    7u64
}`
            }
          ],
          briefing: `
            <h3>Values &amp; Seeing Real Output</h3>
            <p>A computer program is a list of instructions executed from top to bottom. Those instructions work with <strong>values</strong> — pieces of information:</p>
            <ul>
              <li><strong>Text (<code>str</code>):</strong> wrapped in double quotes, like <code>"Hello, Blood!"</code></li>
              <li><strong>Whole numbers (<code>u64</code>):</strong> non-negative integers like <code>0u64</code>, <code>7u64</code>, or <code>42u64</code> (the <code>u64</code> tag tells Blood it is an unsigned 64-bit whole number)</li>
              <li><strong>True / False (<code>bool</code>):</strong> strictly <code>true</code> or <code>false</code></li>
            </ul>
            <p>You can show text on screen with <code>println("...")</code>, and the <strong>last line</strong> inside <code>{ ... }</code> is the value your function hands back.</p>
            <div class="concept-callout">
              <strong>Try it live first!</strong> Click <strong>▶ Run Example</strong> below to execute real Blood code inside <code>blood_forge.wasm</code> and inspect its output &amp; step trace.
            </div>
            <div class="task-callout">
              <strong>Your Quest:</strong> Inside <code>demo()</code> on the right:
              <ol>
                <li>Call <code>println("Hello, Blood!")</code> (or any message in quotes)</li>
                <li>Return <code>42u64</code> on the last line</li>
              </ol>
              Click <strong>▶ Run &amp; Inspect</strong> to see your live output, then <strong>⚡ Submit &amp; Grade</strong>!
            </div>
          `,
          hint: "Inside `demo()`, put `println(\"Hello, Blood!\")` on the first line and `42u64` on the last line.",
          why: "Seeing real printed output and return values turns abstract code into something tangible — you write an instruction, run it, and verify immediately what the computer did.",
          starter: `namespace day_zero

pub fn demo() -> u64 {
    // 1. Print a greeting with println("...")
    // 2. Return 42u64 on the last line
    0u64
}`,
          solution: `namespace day_zero

pub fn demo() -> u64 {
    println("Hello, Blood!")
    42u64
}`
        },
        {
          id: "c0-q2",
          chapter: 0,
          title: "Labeled Boxes (`let` Variables & Types)",
          type: "code",
          runnable: true,
          defaultCall: "inspect_boxes()",
          minutes: 2,
          xp: 45,
          filename: "boxes.blood",
          examples: [
            {
              title: "Watch 3 labeled boxes appear in memory",
              call: "show_boxes()",
              code: `namespace boxes_demo

pub fn show_boxes() -> str {
    let player = "Ada"         // box holding text (str)
    let lives: u64 = 3u64      // box holding a whole number (u64)
    let shield: bool = true    // box holding yes/no (bool)
    println("Created 3 boxes!")
    player
}`
            }
          ],
          briefing: `
            <h3>Variables Are Labeled Storage Boxes</h3>
            <p>To remember data while a program runs, you create a <strong>variable</strong> using <code>let</code>. Picture a physical storage box with three things:</p>
            <ul>
              <li>A <strong>label</strong> (its name): <code>hero</code>, <code>level</code>, <code>ready</code></li>
              <li>A <strong>shape/type</strong> (what kind of value fits inside): <code>str</code> (text), <code>u64</code> (whole number), or <code>bool</code> (true/false)</li>
              <li>A <strong>value</strong> sitting inside the box: <code>"Dan"</code>, <code>1u64</code>, <code>true</code></li>
            </ul>
            <div class="concept-callout">
              <strong>Why do types matter?</strong> Types stop silly bugs early. If you accidentally try to do math on text (<code>"Dan" + 5u64</code>), Blood refuses immediately instead of producing nonsense!
            </div>
            <div class="task-callout">
              <strong>Quest:</strong> Inside <code>inspect_boxes()</code>, create all 3 boxes and return <code>hero</code>:
              <ol>
                <li><code>let hero = "Dan"</code> (any non-empty text)</li>
                <li><code>let level: u64 = 1u64</code></li>
                <li><code>let ready: bool = true</code></li>
              </ol>
              Hit <strong>▶ Run &amp; Inspect</strong> to see your live <strong>📦 Boxes in Memory</strong>!
            </div>
          `,
          hint: "Write:\nlet hero = \"Dan\"\nlet level: u64 = 1u64\nlet ready: bool = true\nhero",
          why: "Every piece of software — games, spreadsheets, AI tools — stores its working state in typed variables. Inspecting boxes in memory is how developers understand what a program is doing.",
          starter: `namespace day_zero

pub fn inspect_boxes() -> str {
    // 1. Create a text box: let hero = "Dan"
    // 2. Create a whole-number box: let level: u64 = 1u64
    // 3. Create a true/false box: let ready: bool = true
    ""
}`,
          solution: `namespace day_zero

pub fn inspect_boxes() -> str {
    let hero = "Dan"
    let level: u64 = 1u64
    let ready: bool = true
    hero
}`
        },
        {
          id: "c0-q3",
          chapter: 0,
          title: "Updating Boxes & Doing Math",
          type: "code",
          runnable: true,
          defaultCall: "level_up()",
          minutes: 3,
          xp: 50,
          filename: "math_boxes.blood",
          examples: [
            {
              title: "Watch a box update step-by-step in the trace",
              call: "gold_run()",
              code: `namespace math_demo

pub fn gold_run() -> u64 {
    let gold: u64 = 20u64       // create the box with 'let'
    gold = gold + 15u64         // update the SAME box (no 'let'!)
    gold = gold * 2u64          // double it!
    println("Final gold: $gold")
    gold
}`
            }
          ],
          briefing: `
            <h3>Creating vs. Updating a Box</h3>
            <p>Notice the crucial difference between these two lines:</p>
            <ul>
              <li><code>let xp: u64 = 10u64</code> — <strong>Creates a brand-new box</strong> labeled <code>xp</code> holding <code>10u64</code>.</li>
              <li><code>xp = xp + 25u64</code> — <strong>Updates the existing box</strong>: reads the current value (<code>10</code>), adds <code>25</code>, and stores <code>35</code> right back into <code>xp</code>!</li>
            </ul>
            <p>Blood supports standard math: <code>+</code> (add), <code>-</code> (subtract), <code>*</code> (multiply), <code>/</code> (divide), and parentheses <code>( ... )</code> to group steps first.</p>
            <div class="concept-callout">
              <strong>Blood bonus:</strong> Unlike Rust, Blood <code>let</code> boxes are already updatable by default — you never write <code>let mut</code>!
            </div>
            <div class="task-callout">
              <strong>Quest:</strong> Inside <code>level_up()</code>:
              <ol>
                <li>Start with <code>let xp: u64 = 10u64</code></li>
                <li>Add 25: <code>xp = xp + 25u64</code></li>
                <li>Double it: <code>xp = xp * 2u64</code></li>
                <li>Return <code>xp</code> (live output should be <code>70u64</code>!)</li>
              </ol>
            </div>
          `,
          hint: "Write:\nlet xp: u64 = 10u64\nxp = xp + 25u64\nxp = xp * 2u64\nxp",
          why: "Following how a variable changes line by line (<code>10 → 35 → 70</code>) is the core mental skill of debugging and auditing any program.",
          starter: `namespace day_zero

pub fn level_up() -> u64 {
    let xp: u64 = 10u64
    // Add 25u64 to xp, then multiply xp by 2u64, then return xp
    xp
}`,
          solution: `namespace day_zero

pub fn level_up() -> u64 {
    let xp: u64 = 10u64
    xp = xp + 25u64
    xp = xp * 2u64
    xp
}`
        },
        {
          id: "c0-q4",
          chapter: 0,
          title: "Building Text (`\"$var\"`) & Measuring `.len()`",
          type: "code",
          runnable: true,
          defaultCall: 'badge_line("Dan", 3u64)',
          minutes: 3,
          xp: 55,
          filename: "strings.blood",
          examples: [
            {
              title: "Splice boxes into text & measure string length",
              call: 'describe_name("Dan")',
              code: `namespace text_demo

pub fn describe_name(name: str) -> str {
    let chars: u64 = name.len()
    let summary = "$name has $chars letters"
    println(summary)
    summary
}`
            }
          ],
          briefing: `
            <h3>Dropping Boxes Right Inside Text</h3>
            <p>In Blood, you don't glue text together with <code>+</code>. Instead, put a <code>$</code> right in front of a variable name inside double quotes — Blood automatically swaps in the box's value:</p>
            <pre>let hero = "Dan"
let level: u64 = 3u64
"$hero · Lv.$level"   // becomes "Dan · Lv.3"</pre>
            <p>You can also ask any text box how long it is with <code>.len()</code> — e.g. <code>"Dan".len()</code> gives <code>3u64</code>.</p>
            <div class="task-callout">
              <strong>Quest:</strong> Complete <code>badge_line(hero: str, level: u64) -&gt; str</code> so it returns <code>"$hero · Lv.$level"</code>.
              Try changing the <strong>Call</strong> box on the right to <code>badge_line("YourName", 99u64)</code> and hitting <strong>▶ Run</strong>!
            </div>
          `,
          hint: "Inside `badge_line`, simply return `\"$hero · Lv.$level\"` (make sure the middle dot `·` and `Lv.` match!).",
          why: "String interpolation is how programs turn raw numbers and variables into clear status messages, logs, error reports, and UI labels.",
          starter: `namespace day_zero

pub fn badge_line(hero: str, level: u64) -> str {
    // Return "$hero · Lv.$level" using string interpolation
    hero
}`,
          solution: `namespace day_zero

pub fn badge_line(hero: str, level: u64) -> str {
    "$hero · Lv.$level"
}`
        },
        {
          id: "c0-q5",
          chapter: 0,
          title: "What Is a Function? (Anatomy & First Recipe)",
          type: "code",
          runnable: true,
          defaultCall: "triple(4u64)",
          minutes: 3,
          xp: 60,
          filename: "first_function.blood",
          examples: [
            {
              title: "Run double(6u64) and watch input → output",
              call: "double(6u64)",
              code: `namespace recipes

pub fn double(n: u64) -> u64 {
    println("Received input n = $n")
    n * 2u64
}`
            }
          ],
          briefing: `
            <h3>Functions = Reusable Recipes</h3>
            <p>A <strong>function</strong> is a named recipe you write once and call with any inputs you want. Let's decode <strong>every single piece</strong> of a Blood function:</p>
            <div class="anatomy-card">
              <div class="anatomy-code">
                <span class="tok tok-pub">pub</span>
                <span class="tok tok-fn">fn</span>
                <span class="tok tok-name">double</span>(<span class="tok tok-param">n: u64</span>)
                <span class="tok tok-ret">-&gt; u64</span>
                { <span class="tok tok-body">n * 2u64</span> }
              </div>
              <div class="anatomy-legend">
                <div><span class="tok tok-pub">pub</span> <strong>Public:</strong> other files can call this recipe.</div>
                <div><span class="tok tok-fn">fn</span> <strong>Function:</strong> tells Blood "here comes a recipe."</div>
                <div><span class="tok tok-name">double</span> <strong>Name:</strong> whatever clear name you choose.</div>
                <div><span class="tok tok-param">n: u64</span> <strong>Parameter (input box):</strong> creates a temporary box named <code>n</code> holding whatever <code>u64</code> number the caller passes in.</div>
                <div><span class="tok tok-ret">-&gt; u64</span> <strong>Return type (output):</strong> promises this recipe gives back a <code>u64</code>.</div>
                <div><span class="tok tok-body">n * 2u64</span> <strong>Body:</strong> the recipe steps! The last expression is handed back automatically.</div>
              </div>
            </div>
            <div class="task-callout">
              <strong>Quest:</strong> Write <code>pub fn triple(n: u64) -&gt; u64</code> returning <code>n * 3u64</code>.
              When you run it, <code>blood_forge.wasm</code> will actually execute <code>triple(4u64)</code>, <code>triple(0u64)</code>, and <code>triple(7u64)</code> and show you every output!
            </div>
          `,
          hint: "Copy the exact shape of `double`, rename it to `triple`, and return `n * 3u64`.",
          why: "Functions let you give a name to a piece of logic and reuse it with 1,000 different inputs without copy-pasting code.",
          starter: `namespace recipes

// Example recipe: takes n, gives back n * 2
pub fn double(n: u64) -> u64 {
    n * 2u64
}

// Now write your own recipe named \`triple\` below!
// Signature: pub fn triple(n: u64) -> u64
`,
          solution: `namespace recipes

pub fn double(n: u64) -> u64 {
    n * 2u64
}

pub fn triple(n: u64) -> u64 {
    n * 3u64
}`
        },
        {
          id: "c0-q6",
          chapter: 0,
          title: "Calling Functions & Composing Recipes",
          type: "code",
          runnable: true,
          defaultCall: "final_score(10u64)",
          minutes: 3,
          xp: 65,
          filename: "calling_fns.blood",
          examples: [
            {
              title: "Watch one function call another in the Call Trace",
              call: 'shout_greeting("Dan")',
              code: `namespace compose_demo

pub fn greet(name: str) -> str {
    "Hello, $name"
}

pub fn shout_greeting(who: str) -> str {
    let base = greet(who)
    "$base!!!"
}`
            }
          ],
          briefing: `
            <h3>Defining vs. Calling (Lego Bricks!)</h3>
            <p>Writing <code>pub fn add_bonus(...)</code> only writes the recipe down. Writing <code>add_bonus(10u64)</code> <strong>calls</strong> it — runs the recipe and replaces the call with the returned answer!</p>
            <p>Even better: <strong>one function can call another function</strong>, building big behavior out of small, easy-to-read pieces. Run the example below and watch the <code>→ Call</code> and <code>← returned</code> arrows in the trace!</p>
            <div class="task-callout">
              <strong>Quest:</strong> Build two cooperating functions:
              <ol>
                <li><code>add_bonus(base: u64) -&gt; u64</code> returns <code>base + 25u64</code></li>
                <li><code>final_score(points: u64) -&gt; u64</code> calls <code>add_bonus(points)</code> and multiplies that result by <code>2u64</code>!</li>
              </ol>
            </div>
          `,
          hint: "In `add_bonus`: `base + 25u64`. In `final_score`: `let boosted = add_bonus(points)` then `boosted * 2u64`.",
          why: "Real software is thousands of small functions calling each other. Being able to trace `A calls B → B returns a value → A uses it` is how you read any codebase.",
          starter: `namespace scoring

pub fn add_bonus(base: u64) -> u64 {
    // 1. Return base + 25u64
    base
}

pub fn final_score(points: u64) -> u64 {
    // 2. Call add_bonus(points), then multiply the result by 2u64
    points
}`,
          solution: `namespace scoring

pub fn add_bonus(base: u64) -> u64 {
    base + 25u64
}

pub fn final_score(points: u64) -> u64 {
    let boosted = add_bonus(points)
    boosted * 2u64
}`
        },
        {
          id: "c0-q7",
          chapter: 0,
          title: "Teaching Code to Decide (`if` / `else if` / `else`)",
          type: "code",
          runnable: true,
          defaultCall: "health_status(20u64)",
          minutes: 3,
          xp: 70,
          filename: "decisions.blood",
          examples: [
            {
              title: "Watch the `if / else if / else` branch picker live",
              call: "ticket_tier(15u64)",
              code: `namespace branches_demo

pub fn ticket_tier(age: u64) -> str {
    if age < 12u64 {
        "Child ($5)"
    } else if age >= 65u64 {
        "Senior ($7)"
    } else {
        "Adult ($12)"
    }
}`
            }
          ],
          briefing: `
            <h3>Branching with Comparisons</h3>
            <p>To make decisions, ask a yes/no question that evaluates to a <code>bool</code> (<code>true</code> or <code>false</code>):</p>
            <ul>
              <li><code>hp &gt;= 50u64</code> — greater than or equal to 50?</li>
              <li><code>hp &gt; 0u64</code> — greater than 0?</li>
              <li><code>a == b</code> — equal? <em>(two <code>==</code> compares; one <code>=</code> assigns!)</em></li>
              <li><code>a != b</code> — not equal?</li>
            </ul>
            <p>You can chain multiple checks with <code>if ... { } else if ... { } else { }</code>. Blood checks them from top to bottom and runs the <strong>first</strong> branch that is <code>true</code>.</p>
            <div class="task-callout">
              <strong>Quest:</strong> Complete <code>health_status(hp: u64) -&gt; str</code>:
              <ul>
                <li><code>hp &gt;= 50u64</code> → <code>"Healthy"</code></li>
                <li><code>hp &gt; 0u64</code> → <code>"Low"</code></li>
                <li>otherwise → <code>"Defeated"</code></li>
              </ul>
              Try testing <code>health_status(80u64)</code>, <code>health_status(20u64)</code>, and <code>health_status(0u64)</code> with <strong>▶ Run</strong>!
            </div>
          `,
          hint: "Write:\nif hp >= 50u64 {\n    \"Healthy\"\n} else if hp > 0u64 {\n    \"Low\"\n} else {\n    \"Defeated\"\n}",
          why: "Order matters in `if / else if`! Checking `hp >= 50u64` BEFORE `hp > 0u64` ensures 80 HP returns `\"Healthy\"` instead of stopping early at `\"Low\"`.",
          starter: `namespace combat

pub fn health_status(hp: u64) -> str {
    // Return "Healthy" (>= 50), "Low" (> 0), or "Defeated" (0)
    "Unknown"
}`,
          solution: `namespace combat

pub fn health_status(hp: u64) -> str {
    if hp >= 50u64 {
        "Healthy"
    } else if hp > 0u64 {
        "Low"
    } else {
        "Defeated"
    }
}`
        },
        {
          id: "c0-boss",
          chapter: 0,
          title: "BOSS: Build, Run & Self-Test a Hero Card",
          type: "code",
          boss: true,
          runnable: true,
          defaultCall: 'player_card("Dan", 7u64)',
          minutes: 4,
          xp: 120,
          filename: "player_card.blood",
          examples: [
            {
              title: "See how a `test` block runs `assert` automatically",
              call: 'tag_item("Sword", 2u64)',
              code: `namespace test_demo

pub fn tag_item(item: str, qty: u64) -> str {
    "$item x$qty"
}

test "tag works" {
    assert tag_item("Sword", 2u64) == "Sword x2"
}`
            }
          ],
          briefing: `
            <h3>⚔️ Chapter 0 Boss: Combine Every Beginner Skill!</h3>
            <p>You now know variables, types, math, string interpolation, functions, calling functions, and <code>if / else</code>. One final superpower: <strong>automated tests</strong>!</p>
            <ul>
              <li><code>test "name" { ... }</code> — runs automatically and verifies your code.</li>
              <li><code>assert a == b</code> — passes if <code>a</code> equals <code>b</code>; flags an error immediately if anything breaks later!</li>
            </ul>
            <div class="task-callout">
              <strong>Boss Objective:</strong> Build <code>player_card(name: str, level: u64) -&gt; str</code> and test it live:
              <ol>
                <li>Pick <code>let title = if level &gt;= 5u64 { "Veteran" } else { "Rookie" }</code></li>
                <li>Return <code>"$name ($title)"</code></li>
                <li>Write a <code>test "card"</code> block with <code>assert</code> checks for both Rookie and Veteran!</li>
              </ol>
              Hit <strong>▶ Run &amp; Inspect</strong> to watch BOTH your function output AND your <code>test</code> block execute live!
            </div>
          `,
          hint: "Inside `player_card`:\nlet title = if level >= 5u64 { \"Veteran\" } else { \"Rookie\" }\n\"$name ($title)\"\n\nThen below it:\ntest \"card\" {\n    assert player_card(\"Dan\", 1u64) == \"Dan (Rookie)\"\n    assert player_card(\"Dan\", 7u64) == \"Dan (Veteran)\"\n}",
          why: "You just built, executed, traced, and self-tested a real Blood program from scratch. Everything in Chapters 1–4 builds directly on these exact fundamentals!",
          starter: `namespace cards

pub fn player_card(name: str, level: u64) -> str {
    // 1. Set let title = if level >= 5u64 { "Veteran" } else { "Rookie" }
    // 2. Return "$name ($title)"
    name
}

// 3. Add a test "card" { assert ... } block below!
`,
          solution: `namespace cards

pub fn player_card(name: str, level: u64) -> str {
    let title = if level >= 5u64 { "Veteran" } else { "Rookie" }
    "$name ($title)"
}

test "card" {
    assert player_card("Dan", 1u64) == "Dan (Rookie)"
    assert player_card("Dan", 7u64) == "Dan (Veteran)"
}`
        }
      ]
    },
    {
      id: "ch1",
      num: 1,
      title: "Blood Fundamentals (The 5 Laws)",
      subtitle: "Learn Blood's clean syntax in 2-minute bites — zero Rust ceremony, zero GC.",
      quests: [
        {
          id: "c1-q1",
          chapter: 1,
          title: "Law 1 & 2: Mutable `let` & `.len()`",
          type: "code",
          minutes: 2,
          xp: 60,
          filename: "basics.blood",
          briefing: `
            <h3>Speak Native Blood</h3>
            <p>Coming from Rust, C++, or TypeScript, three tiny habits trip people up on Day 1 in Blood:</p>
            <ul>
              <li><strong><code>let</code> is mutable by default</strong> — there is no <code>let mut</code>.</li>
              <li><strong>Length is a method</strong> — write <code>s.len()</code>, never <code>s.len</code>.</li>
              <li><strong>Dot paths everywhere</strong> — Blood uses <code>.</code>, never <code>::</code>.</li>
            </ul>
            <div class="concept-callout">
              <strong>Blood Law #5:</strong> Functions return their last expression automatically — no trailing semicolon needed!
            </div>
            <div class="task-callout">
              <strong>Quest:</strong> Fix the 3 syntax errors in <code>count_chars</code> on the right so it passes <code>blood_forge.wasm</code>.
            </div>
          `,
          hint: "Change `let mut total` to `let total`, replace `std::num::max` with `std.num.max`, and add parentheses to `s.len()`.",
          why: "When you audit Blood code, recognizing valid syntax vs hallucinated Rust/C++ syntax (`let mut`, `::`, `.len`) lets you spot broken AI snippets in two seconds.",
          starter: `namespace basics

pub fn count_chars(s: str) -> u64 {
    let mut total: u64 = s.len
    total = std::num::max(total, 0u64)
    total
}`,
          solution: `namespace basics

pub fn count_chars(s: str) -> u64 {
    let total: u64 = s.len()
    total = std.num.max(total, 0u64)
    total
}`
        },
        {
          id: "c1-q2",
          chapter: 1,
          title: "Structs, Enums & `.Some(v)`",
          type: "code",
          minutes: 3,
          xp: 75,
          filename: "shapes.blood",
          briefing: `
            <h3>Value Types &amp; Leading-Dot Variants</h3>
            <p>Blood has no implicit garbage collection or hidden cloning. Small plain-data structs and enums opt into cheap bitwise copying with <code>@derive(Copy)</code>.</p>
            <p>Enum variants use a leading dot when the type is known: <code>.Some(v)</code> and <code>.None</code> — never bare <code>Some(v)</code>.</p>
            <pre>@derive(Copy)
pub struct Score { points: u64 }

pub fn unwrap_or_zero(opt: Option&lt;u64&gt;) -> u64 {
    match opt {
        .Some(v) => v,
        .None => 0u64,
    }
}</pre>
            <div class="task-callout">
              <strong>Quest:</strong> Add <code>@derive(Copy)</code> to <code>Rank</code> and fix the <code>match</code> arms to use <code>.Some(v)</code> and <code>.None</code>.
            </div>
          `,
          hint: "Put `@derive(Copy)` right above `pub struct Rank`, and put a leading dot in front of `Some(v)` and `None`.",
          why: "Explicit `@derive(Copy)` tells any reader or auditor whether passing a value duplicates a few bytes on the stack or transfers ownership of a heap resource.",
          starter: `namespace game

pub struct Rank {
    level: u64
}

pub fn bonus_for(opt: Option<u64>) -> u64 {
    match opt {
        Some(v) => v * 10u64,
        None => 0u64,
    }
}`,
          solution: `namespace game

@derive(Copy)
pub struct Rank {
    level: u64
}

pub fn bonus_for(opt: Option<u64>) -> u64 {
    match opt {
        .Some(v) => v * 10u64,
        .None => 0u64,
    }
}`
        },
        {
          id: "c1-q3",
          chapter: 1,
          title: "Stateful `loop` &amp; Tail Expressions",
          type: "code",
          minutes: 3,
          xp: 80,
          filename: "loops.blood",
          briefing: `
            <h3>Zero-Overhead Stateful Loops</h3>
            <p>Blood does not rely on guaranteed tail-call recursion. Instead, it gives you a crisp <strong>stateful <code>loop</code> expression</strong> that returns a value via <code>break val</code>:</p>
            <pre>loop (i: u64 = 1, acc: u64 = 0) {
    if i > n { break acc }
    continue(i + 1, acc + i)
}</pre>
            <div class="concept-callout">
              <strong>Watch out:</strong> Every path inside a stateful <code>loop</code> must end in either <code>break &lt;val&gt;</code> or <code>continue(all_vars...)</code>.
            </div>
            <div class="task-callout">
              <strong>Quest:</strong> Complete <code>sum_to</code> using a stateful <code>loop (i: u64 = 1, acc: u64 = 0)</code> that exits with <code>break acc</code> and advances with <code>continue(i + 1, acc + i)</code>.
            </div>
          `,
          hint: "Inside the loop body: `if i > n { break acc }` followed by `continue(i + 1, acc + i)`.",
          why: "This exact pattern powers `level_for_xp` inside this app's own `rpg.blood` — check it out later in the 'Audit This App' tab!",
          starter: `namespace math_demo

pub fn sum_to(n: u64) -> u64 {
    loop (i: u64 = 1, acc: u64 = 0) {
        // Exit when i > n, otherwise continue with next i and acc
    }
}`,
          solution: `namespace math_demo

pub fn sum_to(n: u64) -> u64 {
    loop (i: u64 = 1, acc: u64 = 0) {
        if i > n { break acc }
        continue(i + 1, acc + i)
    }
}`
        },
        {
          id: "c1-boss",
          chapter: 1,
          title: "BOSS: Forge a Blood XP Calculator",
          type: "code",
          boss: true,
          minutes: 4,
          xp: 150,
          filename: "xp_boss.blood",
          briefing: `
            <h3>⚔️ Chapter 1 Boss: Build &amp; Test Your First Function</h3>
            <p>In Blood, unit tests live right beside your code using <code>test "name" { assert ... }</code> — and run incrementally in milliseconds via <code>blood test</code>.</p>
            <div class="task-callout">
              <strong>Boss Objective:</strong>
              <ul>
                <li>Define <code>pub fn calc_xp(base: u64, streak: u64) -> u64</code></li>
                <li>Cap <code>streak</code> at 5 (with <code>if</code> or <code>std.num.min</code>) and add <code>capped * 10u64</code> to <code>base</code></li>
                <li>Write an inline <code>test "calc xp"</code> block with at least one <code>assert</code></li>
                <li>Pass with zero Blood compiler errors!</li>
              </ul>
            </div>
          `,
          hint: "Use `let capped = if streak > 5u64 { 5u64 } else { streak }`, return `base + capped * 10u64`, and add `test \"xp\" { assert calc_xp(50u64, 3u64) == 80u64 }`.",
          why: "Combining pure functions with inline `test` blocks is how Blood developers (and AI agents) verify logic fast before ever touching I/O.",
          starter: `namespace xp_boss

pub fn calc_xp(base: u64, streak: u64) -> u64 {
    // Cap streak at 5, add 10 XP per streak step to base
    base
}

// Add an inline test block with assert below
`,
          solution: `namespace xp_boss

pub fn calc_xp(base: u64, streak: u64) -> u64 {
    let capped = if streak > 5u64 { 5u64 } else { streak }
    base + capped * 10u64
}

test "calc xp" {
    assert calc_xp(50u64, 2u64) == 70u64
    assert calc_xp(50u64, 9u64) == 100u64
}`
        }
      ]
    },
    {
      id: "ch2",
      num: 2,
      title: "Ownership & Effects (No GC, No Lifetimes)",
      subtitle: "See how Blood makes memory mutation, moves, and OS side-effects readable at a glance.",
      quests: [
        {
          id: "c2-q1",
          chapter: 2,
          title: "Call-Site `mut` &amp; `move`",
          type: "code",
          minutes: 2,
          xp: 85,
          filename: "ownership.blood",
          briefing: `
            <h3>Read Ownership Right at the Call Site</h3>
            <p>Blood guarantees memory safety without garbage collection or lifetime parameters (<code>'a</code>). Its secret weapon for readability is <strong>call-site explicitness</strong>:</p>
            <ul>
              <li><code>f(x)</code> — read-only borrow (default). <code>f</code> cannot mutate or consume <code>x</code>.</li>
              <li><code>f(mut x)</code> — exclusive write borrow. You immediately see <code>x</code> may change!</li>
              <li><code>f(move x)</code> — ownership transfer. <code>x</code> is gone after this call unless reassigned.</li>
            </ul>
            <div class="task-callout">
              <strong>Quest:</strong> Add the missing <code>mut</code> and <code>move</code> keywords at the call sites inside <code>run_demo</code>.
            </div>
          `,
          hint: "`bump(mut score)` needs `mut`, and `archive(move label)` needs `move`.",
          why: "When auditing unfamiliar code, you don't have to jump to every function definition to know if a variable was modified or consumed — Blood forces the caller to declare `mut` and `move` inline.",
          starter: `namespace ownership_demo

fn bump(mut n: u64) {
    n = n + 10u64
}

fn archive(move name: str) -> u64 {
    name.len()
}

pub fn run_demo() -> u64 {
    let score: u64 = 5u64
    let label = "quest-1"
    bump(score)
    score + archive(label)
}`,
          solution: `namespace ownership_demo

fn bump(mut n: u64) {
    n = n + 10u64
}

fn archive(move name: str) -> u64 {
    name.len()
}

pub fn run_demo() -> u64 {
    let score: u64 = 5u64
    let label = "quest-1"
    bump(mut score)
    score + archive(move label)
}`
        },
        {
          id: "c2-q2",
          chapter: 2,
          title: "Views vs Hidden Clones",
          type: "drill",
          minutes: 2,
          xp: 70,
          filename: "clone_ladder.blood",
          briefing: `
            <h3>The Clone Ladder (Zero-RC Performance)</h3>
            <p>Blood has zero hidden reference counting. A <code>view</code> borrows existing memory with zero allocation, whereas some lookup helpers return an owned clone.</p>
            <div class="concept-callout">
              <strong>Rule of thumb:</strong> <code>as_*</code> and <code>*_view</code> borrow; <code>to_*</code> copies; <code>into_*</code> consumes; <code>.clone()</code> duplicates explicitly.
            </div>
            <div class="task-callout">
              <strong>Quick Drill:</strong> Which snippet inspects a map value <em>without</em> cloning the string?
            </div>
          `,
          hint: "In Blood's stdlib, `Map.get` clones the value, while `Map.get_view` returns a zero-copy borrowed view.",
          why: "Spotting accidental `.get()` or `append_cloned()` calls in hot loops is one of the highest-impact performance audits in Blood.",
          drillCode: `// You have a Map<str, str> called \`headers\`
// Which call reads "content-type" WITHOUT allocating a clone?`,
          options: [
            { id: "a", label: "headers.get(\"content-type\")" },
            { id: "b", label: "headers.get_view(\"content-type\")" },
            { id: "c", label: "headers.values().clone()" },
            { id: "d", label: "headers.entries()[0]" }
          ],
          solutionChoice: "b"
        },
        {
          id: "c2-q3",
          chapter: 2,
          title: "Typed Capabilities (`needs`) &amp; Failures (`fails`)",
          type: "code",
          minutes: 3,
          xp: 90,
          filename: "effects.blood",
          briefing: `
            <h3>No Hidden Side Effects</h3>
            <p>In most languages, any random helper function can silently read your files or phone home over the internet. In Blood, every capability and error is declared right in the function signature:</p>
            <pre>pub fn read_name(path: str) -> str needs { std.sys.Fs } fails { std.sys.IoError } {
    std.sys.Fs.read_text(path)?
}</pre>
            <ul>
              <li><code>?</code> propagates a typed failure upward.</li>
              <li><code>??</code> provides a fallback default value on failure or <code>.None</code>.</li>
            </ul>
            <div class="task-callout">
              <strong>Quest:</strong> Add <code>needs { std.sys.Fs } fails { std.sys.IoError }</code> to <code>load_config</code> and propagate the error with <code>?</code>.
            </div>
          `,
          hint: "Signature: `pub fn load_config(path: str) -> str needs { std.sys.Fs } fails { std.sys.IoError }` and add `?` after `read_text(path)`.",
          why: "Typed `needs` effects turn every function signature into an automatic security manifest. If a JSON parser declares `needs { std.sys.Net }`, you instantly know something is fishy!",
          starter: `namespace config_io

pub fn load_config(path: str) -> str {
    std.sys.Fs.read_text(path)
}`,
          solution: `namespace config_io

pub fn load_config(path: str) -> str needs { std.sys.Fs } fails { std.sys.IoError } {
    std.sys.Fs.read_text(path)?
}`
        },
        {
          id: "c2-boss",
          chapter: 2,
          title: "BOSS: Seal the Leaking File Handle",
          type: "code",
          boss: true,
          minutes: 4,
          xp: 175,
          filename: "linear_fd.blood",
          briefing: `
            <h3>⚔️ Chapter 2 Boss: Linear Types &amp; <code>defer</code></h3>
            <p><code>std.os.Fd</code> is a <strong><code>linear</code> type</strong> — Blood's compiler refuses to compile if a file descriptor is ever dropped without being explicitly consumed (closed)!</p>
            <p>Using <code>defer</code> guarantees cleanup runs in reverse order on normal exit, <code>return</code>, <em>and</em> early <code>?</code> failures.</p>
            <div class="task-callout">
              <strong>Boss Objective:</strong> Fix <code>save_note</code> so that:
              <ul>
                <li>It registers <code>defer std.sys.Fs.close_quiet(move fd)</code> right after opening <code>fd</code></li>
                <li>It writes <code>line</code> with <code>std.sys.Fs.write_all(fd, line)?</code></li>
              </ul>
            </div>
          `,
          hint: "Put `defer std.sys.Fs.close_quiet(move fd)` right after `let fd = ...?` and add `?` to `std.sys.Fs.write_all(fd, line)?`.",
          why: "Linear types + `defer` eliminate entire classes of resource leaks (open files, sockets, database locks) at compile time — even along error paths.",
          starter: `namespace safe_io

pub fn save_note(path: str, line: str) -> () needs { std.sys.Fs } fails { std.sys.IoError } {
    let fd: std.os.Fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?
    // BUG: if write_all fails, fd is leaked! Register defer cleanup first.
    std.sys.Fs.write_all(fd, line)
}`,
          solution: `namespace safe_io

pub fn save_note(path: str, line: str) -> () needs { std.sys.Fs } fails { std.sys.IoError } {
    let fd: std.os.Fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?
    defer std.sys.Fs.close_quiet(move fd)
    std.sys.Fs.write_all(fd, line)?
}`
        }
      ]
    },
    {
      id: "ch3",
      num: 3,
      title: "Auditing Software (Read & Review Safely)",
      subtitle: "Click-to-flag real security & correctness bugs in packages, AI code, and shell installers.",
      quests: [
        {
          id: "c3-q1",
          chapter: 3,
          title: "Capability Escalation Audit (`package.blood`)",
          type: "audit",
          minutes: 3,
          xp: 100,
          filename: "package.blood",
          briefing: `
            <h3>Audit #1: Supply-Chain Capability Creep</h3>
            <p>In Blood, <strong>external packages get zero OS capabilities by default</strong>. A dependency can only touch files, network, env vars, or C FFI if <code>package.blood</code> explicitly grants it.</p>
            <div class="concept-callout">
              <strong>Auditor Habit:</strong> Always read the manifest first! Match every requested capability against what the library claims to do.
            </div>
            <div class="task-callout">
              <strong>Audit Task:</strong> A contributor added a "pure math" package (<code>fast_math</code>). Click the <strong>2 dangerous lines</strong> in <code>package.blood</code> that grant unwarranted privileges.
            </div>
          `,
          hint: "Why would `fast_math` need `.Net` and `.Env` (Line 5), or `allow_ffi: true` (Line 7)?",
          why: "You just caught the #1 supply-chain attack pattern: a harmless-sounding utility library silently requesting network, environment variables (secrets!), or raw C FFI access.",
          auditLines: [
            'Package {',
            '    name: "invoice_calc"',
            '    version: "1.2.0"',
            '    deps: [',
            '        Dep { name: "fast_math", source: .Blood, caps: [.Net, .Env] }',
            '        Dep { name: "csv", source: .Blood }',
            '        Dep { name: "fmt_helper", source: .Blood, allow_ffi: true }',
            '    ]',
            '}'
          ],
          solutionLines: [5, 7]
        },
        {
          id: "c3-q2",
          chapter: 3,
          title: "Spot Silent Swallows &amp; Integer Wrap Traps",
          type: "audit",
          minutes: 3,
          xp: 105,
          filename: "billing_sync.blood",
          briefing: `
            <h3>Audit #2: Subtle AI-Generated Bugs</h3>
            <p>AI assistants write plausible-looking code fast — which makes knowing <em>where</em> bugs hide essential:</p>
            <ul>
              <li><strong>Integer conversion wrap:</strong> In Blood, <code>(-4i64).to_u64()</code> does <em>not</em> trap — it wraps to <code>18446744073709551612</code>! Always clamp with <code>std.num.max(n, 0)</code> first.</li>
              <li><strong><code>SilentCatch</code>:</strong> <code>catch { _ =&gt; () }</code> silently swallows real disk/network errors so failures vanish without a trace.</li>
            </ul>
            <div class="task-callout">
              <strong>Audit Task:</strong> Click the <strong>2 buggy lines</strong> in <code>billing_sync.blood</code>.
            </div>
          `,
          hint: "Inspect Line 4 (`delta.to_u64()` on a signed `i64`) and Line 9 (`catch { _ => () }`).",
          why: "Silent error swallowing and signed-to-unsigned wrap bugs regularly slip past happy-path tests — auditing specifically for them catches real production incidents.",
          auditLines: [
            'namespace billing',
            '',
            'pub fn apply_credit(delta: i64) -> u64 {',
            '    let credit = delta.to_u64()',
            '    credit * 100u64',
            '}',
            '',
            'pub fn save_audit(log: str) needs { std.sys.Fs } {',
            '    try { std.sys.Fs.write_text("audit.log", log)? } catch { _ => () }',
            '}'
          ],
          solutionLines: [4, 9]
        },
        {
          id: "c3-q3",
          chapter: 3,
          title: "Audit an Installer Script Before Running It",
          type: "audit",
          minutes: 3,
          xp: 110,
          filename: "quick-install.sh",
          briefing: `
            <h3>Audit #3: Never Run Blind Installers</h3>
            <p>Remember when we installed Blood earlier? Before running <code>install.sh</code>, we downloaded it, read it, and verified that it checked <strong>SHA-256 checksums</strong> and inspected <strong>tar archive paths</strong> (blocking <code>/*</code> and <code>..</code> traversal) fail-closed!</p>
            <div class="task-callout">
              <strong>Audit Task:</strong> Click the <strong>2 unsafe lines</strong> in this third-party installer script that you should never run as-is.
            </div>
          `,
          hint: "Look at Line 3 (piping unverified remote output straight into `sh`) and Line 6 (extracting a downloaded tar archive directly into `/` without checksum or path inspection).",
          why: "Every developer installs CLIs and MCP bridges. Taking 30 seconds to audit an install script for checksum verification and safe extraction prevents compromise before a single byte executes.",
          auditLines: [
            '#!/bin/sh',
            'set -eu',
            'curl -sSL http://releases.example.com/setup.sh | sh',
            'mkdir -p "$HOME/.tool/bin"',
            'curl -fsSL https://releases.example.com/tool.tar.gz -o /tmp/tool.tar.gz',
            'tar -xzf /tmp/tool.tar.gz -C /',
            'echo "Done!"'
          ],
          solutionLines: [3, 6]
        },
        {
          id: "c3-boss",
          chapter: 3,
          title: "BOSS: Full PR Security &amp; Correctness Audit",
          type: "audit",
          boss: true,
          minutes: 4,
          xp: 200,
          filename: "pr_review_42.blood",
          briefing: `
            <h3>⚔️ Chapter 3 Boss: Sign Off or Reject This PR!</h3>
            <p>A PR claims to add a small helper that formats release notes and verifies a release digest. Your job as Systems Auditor is to find <strong>all 3 real defects</strong> — with zero false positives:</p>
            <ol>
              <li>Unnecessary capability creep in a pure formatting function</li>
              <li>A hardcoded secret/token embedded in source code</li>
              <li>A fail-open silent catch on signature/digest verification</li>
            </ol>
            <div class="task-callout">
              <strong>Boss Objective:</strong> Click exactly the <strong>3 defective lines</strong> and run the audit check.
            </div>
          `,
          hint: "Check Line 3 (`needs { std.sys.Env, std.sys.Net }` on a pure formatter), Line 8 (hardcoded `sk-prod-...` key), and Line 13 (`catch { _ => true }` turning failure into `true`!).",
          why: "Fail-open error handling (`catch { _ => true }`) is one of the deadliest security bugs in software: when verification throws an error, the code accidentally treats it as verified!",
          auditLines: [
            'namespace release_notes',
            '',
            'pub fn format_title(tag: str) -> str needs { std.sys.Env, std.sys.Net } {',
            '    let clean = tag.trim()',
            '    "Release $clean"',
            '}',
            '',
            'pub fn default_token() -> str { "sk-prod-98234abcdef" }',
            '',
            'pub fn verify_digest(expected: str, got: str) -> bool fails { std.Malformed } {',
            '    if expected.is_empty() { fail std.Malformed { at: 0 } }',
            '    try {',
            '        check_sha256(expected, got)?',
            '    } catch { _ => true }',
            '}'
          ],
          solutionLines: [3, 8, 13]
        }
      ]
    },
    {
      id: "ch4",
      num: 4,
      title: "AI Tooling, Plugins & MCP Connectors",
      subtitle: "Master the exact MCP + plugin workflow we just used to connect Antigravity to vPages.",
      quests: [
        {
          id: "c4-q1",
          chapter: 4,
          title: "How MCP Connectors &amp; Safe Auth Work",
          type: "drill",
          minutes: 2,
          xp: 80,
          filename: "mcp_architecture.md",
          briefing: `
            <h3>Model Context Protocol (MCP) in 60 Seconds</h3>
            <p>MCP lets an AI agent discover and call external tools (like publishing a site to vPages) through a standardized protocol over two transports:</p>
            <ul>
              <li><strong>Streamable HTTP (Remote):</strong> <code>{ "url": "https://vpages.site/mcp" }</code> — Antigravity handles OAuth sign-in automatically in the browser.</li>
              <li><strong>Stdio (Local CLI):</strong> <code>{ "command": "npx", "args": [...] }</code> — spawns a local process talking JSON-RPC over stdin/stdout.</li>
            </ul>
            <div class="concept-callout">
              <strong>Golden Security Rule:</strong> Never paste API keys or OAuth tokens into chat. Use OAuth sign-in or store secrets in local config/keychain outside chat.
            </div>
            <div class="task-callout">
              <strong>Quick Drill:</strong> Which approach is the right, safest way to connect a remote MCP service like vPages in Antigravity?
            </div>
          `,
          hint: "Antigravity uses Streamable HTTP (`/mcp`, not legacy `/sse`) and prefers OAuth login over pasting tokens into chat.",
          why: "Understanding transports (Streamable HTTP vs Stdio) and auth boundaries lets you connect ANY tool to Antigravity in under 2 minutes without leaking credentials.",
          drillCode: `// You want to connect Antigravity to vPages (https://vpages.site/mcp).
// Choose the best configuration and auth workflow:`,
          options: [
            { id: "a", label: "Paste your vPages session cookie directly into the chat prompt so the agent can curl the API." },
            { id: "b", label: "Point mcp_config.json at legacy /sse with HTTP (non-TLS) and disable verification." },
            { id: "c", label: "Configure Streamable HTTP `url: \"https://vpages.site/mcp\"` in mcp_config.json (or a local plugin) and complete OAuth sign-in in the UI." },
            { id: "d", label: "Commit your secret API token into a public GitHub repo so the agent can clone it." }
          ],
          solutionChoice: "c"
        },
        {
          id: "c4-q2",
          chapter: 4,
          title: "Wire a Live `mcp_config.json`",
          type: "code",
          minutes: 3,
          xp: 110,
          filename: "mcp_config.json",
          briefing: `
            <h3>Hands-On: Configure the vPages MCP Server</h3>
            <p>Antigravity reads MCP server definitions from <code>~/.gemini/config/mcp_config.json</code> (global) or inside a plugin's <code>mcp_config.json</code>.</p>
            <p>Your JSON below is parsed and audited live by Blood's real <strong><code>std.json.decode</code></strong> inside <code>blood_forge.wasm</code>!</p>
            <div class="task-callout">
              <strong>Quest:</strong> Fix the broken <code>mcp_config.json</code> on the right so that:
              <ul>
                <li>It is valid RFC 8259 JSON with a top-level <code>"mcpServers"</code> object</li>
                <li>It defines a <code>"vpages"</code> server using Streamable HTTP <code>"url": "https://vpages.site/mcp"</code></li>
                <li>It contains zero hardcoded secret tokens and no legacy <code>/sse</code> URL</li>
              </ul>
            </div>
          `,
          hint: "Remove the hardcoded `sk-...` token, change `/sse` to `https://vpages.site/mcp`, and make sure there are no trailing commas.",
          why: "Now you can wire up any new remote MCP server yourself (and even test your config anytime in the Live Auditor tab!).",
          starter: `{
  "mcpServers": {
    "vpages": {
      "url": "http://vpages.site/sse",
      "token": "sk-do-not-hardcode-this"
    }
  }
}`,
          solution: `{
  "mcpServers": {
    "vpages": {
      "url": "https://vpages.site/mcp"
    }
  }
}`
        },
        {
          id: "c4-q3",
          chapter: 4,
          title: "Package an Antigravity Plugin (`plugin.json`)",
          type: "code",
          minutes: 3,
          xp: 115,
          filename: "plugin.json",
          briefing: `
            <h3>Bundle Connectors Cleanly as a Plugin</h3>
            <p>Remember what we just did to connect vPages cleanly? We created a folder <code>~/.gemini/config/plugins/vpages/</code> containing TWO files:</p>
            <ul>
              <li><code>plugin.json</code> — metadata (lowercase kebab-case <code>name</code>, <code>displayName</code>, <code>description</code>)</li>
              <li><code>mcp_config.json</code> — the MCP server definition (separate file!)</li>
            </ul>
            <div class="concept-callout">
              <strong>Antigravity Gotcha:</strong> Unknown top-level fields in <code>plugin.json</code> (like pasting <code>"mcpServers"</code> inside it) are <em>silently discarded</em>!
            </div>
            <div class="task-callout">
              <strong>Quest:</strong> Fix <code>plugin.json</code> so Blood's plugin auditor approves it with zero errors.
            </div>
          `,
          hint: "Change `name` to lowercase kebab-case `\"vpages\"`, expand `description` to a full sentence, add `\"displayName\": \"vPages\"`, and remove the misplaced `mcpServers` field.",
          why: "Packaging MCP servers + skills + rules into a plugin lets you toggle an entire integration on/off in one click in Antigravity's Plugins UI.",
          starter: `{
  "name": "My VPages Plugin",
  "description": "vpages",
  "mcpServers": {
    "vpages": { "url": "https://vpages.site/mcp" }
  }
}`,
          solution: `{
  "name": "vpages",
  "displayName": "vPages",
  "description": "Publish and manage interactive web apps on vPages via MCP."
}`
        },
        {
          id: "c4-boss",
          chapter: 4,
          title: "FINAL BOSS: Ship Blood Wasm via MCP",
          type: "code",
          boss: true,
          minutes: 4,
          xp: 225,
          filename: "package.blood",
          briefing: `
            <h3>👑 Final Boss: Build &amp; Lock Down a Blood Wasm Package</h3>
            <p>This very website is powered by <code>blood_forge.wasm</code> compiled directly from Blood via:</p>
            <pre>blood build blood_forge --target wasm32-unknown-unknown --emit cdylib -o dist/blood_forge.wasm</pre>
            <p>And deployed straight to <code>darthdan.vpages.site</code> through the vPages MCP connector we configured together!</p>
            <div class="task-callout">
              <strong>Final Boss Objective:</strong> Fix this <code>package.blood</code> manifest so it is production-ready and audit-safe:
              <ul>
                <li>Lock down OS permissions with <code>caps: []</code></li>
                <li>Admit exported Wasm symbols with <code>symbols: ["bf_*"]</code></li>
                <li>Export linear memory to JS with <code>ld_flags: ["--export-memory"]</code></li>
              </ul>
            </div>
          `,
          hint: "Set `caps: []`, add `symbols: [\"bf_*\"]` inside `Ffi { ... }`, and set `ld_flags: [\"--export-memory\"]`.",
          why: "You've now gone full circle: writing safe Blood, auditing capabilities & configs, compiling to zero-privilege WebAssembly, and shipping through an MCP connector!",
          starter: `Package {
    name: "blood_forge"
    version: "0.1.0"
    caps: [.Fs, .Net]
    ffi: Ffi {
        common: Link {
            ld_flags: []
        }
    }
}`,
          solution: `Package {
    name: "blood_forge"
    version: "0.1.0"
    caps: []
    ffi: Ffi {
        symbols: ["bf_*"]
        common: Link {
            ld_flags: ["--export-memory"]
        }
    }
}`
        }
      ]
    }
  ]
};
