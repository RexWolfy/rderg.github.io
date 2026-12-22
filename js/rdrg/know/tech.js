// Computers and code.
export default String.raw`
@programming|programming,coding,code,learn to code,learn programming,programmer,software,developer,software engineer|programming
= Programming is explaining something so exactly that even a machine can follow it. Most of the work is finding out what you actually meant.
+ Professionals spend more time reading code and deciding what not to build than typing.
+ The first language matters less than people say. The ideas carry over: values, conditions, loops, functions and data.
? It's worth learning even if you never do it for a living, because it teaches you to break large problems into small ones.
> Pick one language. Python for data and scripts, JavaScript for anything in a browser.
> Learn variables, conditions, loops and functions, and nothing else for two weeks.
> Build something tiny that you want: a tip calculator, a quiz, a page about your cat.
> When it breaks, read the whole error message, slowly.
> Then build something slightly too hard.
~ A recipe is a program. “Fry until golden” is a loop with a condition.
! Watching tutorials without typing. It feels like learning, and it's television.
* making repetitive work disappear, and turning ideas into things people can use
- problems that are really about people
: It's telling a computer what to do, in tiny steps, because it can't guess.
^ What would you like to make? That decides the best place to start.
& python,javascript,debugging,algorithms

@python|python,py|Python
= Python is a general-purpose language that's easy to read, and used heavily for data, science, automation and AI.
+ It uses indentation to show structure, so the code has to look the way it works.
+ It's slow at raw number crunching, but the heavy lifting is usually done by libraries written in C.
? People pick it because there's a library for nearly everything and little ceremony before something runs.
> Install Python 3 and an editor.
> Learn lists, dictionaries, functions, and reading a file.
> Automate one dull job you do every week.
> Use a virtual environment for each project, so their libraries don't argue.
~ [ x * 2 for x in numbers if x > 0 ] reads nearly like the English for it.
! Using a list as a default argument. It's created once and shared by every call.
* data work, scripts, teaching and AI
- browsers, phone apps, and code where every microsecond counts
: It's a computer language that looks a bit like English.
^ What do you want to use it for?
& javascript,programming,machine-learning,sql

@javascript|javascript,js,node js,nodejs|JavaScript
= JavaScript is the language that browsers speak. If something moves on a web page without reloading it, that's usually JavaScript.
+ It runs one thing at a time, and waits for slow things with promises and async/await.
+ rdergOS is written in it, all of it, with no libraries.
? It's everywhere because it's the one language every browser already has.
> Open a browser's developer tools and type 1 + 1 in the console.
> Learn functions, arrays, objects, and how to change the page.
> Make a button do something.
> Learn fetch and async/await once that feels easy.
~ document.body.style.background = 'gold' is a complete and useful program.
! Using == where you mean ===. The first one tries to be helpful, and '' == 0 comes out true.
* anything interactive in a browser, and small servers
- heavy calculations, and people who like strict rules. TypeScript helps with the second
: It makes web pages do things when you press them.
^ Is it for a page, a server or a game?
& typescript,html,css,react,python

@typescript|typescript,ts|TypeScript
= TypeScript is JavaScript with types: you say what kind of value goes where, and a tool checks it before the code runs.
? On a small script it's overhead. On a large project with several people, it catches a whole class of mistakes, and the editor can help you far more.
> Rename one file from .js to .ts and see what it complains about.
> Type the edges first: what comes in and what goes out.
> Let it work out the rest. You rarely need to label everything.
! Writing “any” whenever it complains. That switches off the part you came for.
* larger projects and teams
- tiny scripts and quick experiments
: It's JavaScript with somebody checking your spelling.
& javascript,testing,architecture

@html|html,web page,webpage,make a website,build a website,website|HTML
= HTML says what each part of a page is: a heading, a paragraph, a link, a button. CSS says how it looks, and JavaScript says how it behaves.
? Choosing the right element gives you keyboard support, screen reader support and sensible behaviour for free.
> Make a file called index.html.
> Put in a title, one h1, a paragraph and a link.
> Open it in a browser. That's a website.
> Host it free on a service such as GitHub Pages, which is what this one does.
~ <button> can be reached with the Tab key and pressed with Space. A clickable <div> can do neither until you teach it.
! Using divs for everything.
* the content and structure of anything on the web
- looks and logic
: It's the bones of a web page.
^ What's the site for?
& css,javascript,accessibility,web-design

@css|css,stylesheet,flexbox,grid layout,center a div,centre a div|CSS
= CSS decides how a page looks: its colours, spacing, layout and movement.
+ Flexbox arranges things in one direction. Grid arranges them in two. Between them they cover nearly every layout.
? It feels slippery because several rules can apply to the same thing, and the most specific one wins.
> Learn the box model: content, padding, border, margin.
> Learn flexbox, then grid.
> Design for the narrow screen first, then let it widen.
> Use custom properties for your colours, so there's one place to change them.
~ To centre anything: display: grid; place-items: center; on the parent. It took the industry about twenty years.
! Adding !important to win an argument with yourself.
* layout, looks and simple movement
- logic, and people who were promised it would be easy
: It's the clothes a web page wears.
^ Is there a layout you're fighting with?
& html,web-design,typography,colour

@react|react,vue,svelte,angular,frontend framework,framework|front-end frameworks
= React, Vue and Svelte solve the same problem: keeping what's on the screen in step with your data, without changing each bit by hand.
+ You describe how the page should look for any given data, and the framework works out what to change.
? They earn their keep when a page has a lot of state. A page that mostly shows text doesn't need one.
> Learn plain JavaScript first. You'll know what the framework is doing for you.
> Build one small thing with components, props and state.
> Keep state as close as possible to where it's used.
~ A spreadsheet works the same way. Change a cell, and everything that depends on it follows.
! Reaching for one before there's a problem it solves.
* apps with lots of changing data, and teams that want shared habits
- small sites, where they add weight and upkeep
: You say what it should look like, and it keeps it that way.
& javascript,architecture,performance

@rust|rust,rustlang|Rust
= Rust is a fast language that rules out whole kinds of memory bugs before the program runs, without needing a garbage collector.
+ Its central idea is ownership: each value has one owner, and the compiler checks who may borrow it.
? Many serious security holes in C and C++ are memory mistakes. Rust makes most of them impossible to compile.
> Work through the official book, slowly.
> Write a small command-line tool.
> Read the compiler's messages. They're unusually good teachers.
! Fighting the borrow checker with clone() everywhere. It's fine while you're learning, then go back.
* systems code, tools, and places where speed and safety both matter
- quick prototypes
: It's a very fast language with a very strict teacher.
& c,programming,performance

@c|c language,c programming,c plus plus,cpp|C and C++
= C is a small language that sits close to the machine. C++ adds a great deal on top. Between them they run most operating systems, games and engines.
? You manage memory yourself. That's where the speed comes from, and the bugs.
> Learn pointers with a pencil. Draw the boxes and arrows.
> Compile with every warning on, and with the address sanitiser.
~ A pointer is a house number, not a house.
! Reading past the end of an array. C won't stop you, or tell you.
* operating systems, devices, games and engines
- anything where a mistake with memory would be expensive and Rust is an option
: You're talking to the computer nearly in its own words.
& rust,memory-ram,compilers

@java|java,c sharp,csharp,kotlin|Java
= Java is a steady, strongly typed language used for large business systems and Android. It isn't related to JavaScript beyond the name.
+ It runs on a virtual machine, so the same program works on different computers.
? Companies like it because twenty-year-old code still runs, and it's easy to hire for.
* big, long-lived systems with many people
- small scripts
: It's a careful language for very big programs.
& javascript,oop,programming

@sql|sql,database,databases,postgres,mysql,sqlite,nosql,query|databases and SQL
= A database keeps facts safely and answers questions about them. SQL is how you ask: you describe what you want, and it works out how to fetch it.
+ An index is like the one at the back of a book. It makes finding quick and writing slightly slower.
? Files are fine until two people write at once, or you need to find one row in a million.
> Learn SELECT, WHERE, JOIN and GROUP BY. That's most of daily life.
> Design tables so that each fact is stored in one place.
> Add indexes for the questions you ask often.
> Start with SQLite or PostgreSQL. You're unlikely to outgrow the second.
~ SELECT name FROM ducks WHERE wet = true ORDER BY age;
! Building queries by gluing in what users typed. That's how SQL injection happens. Use parameters.
* facts that must be right, and questions you haven't thought of yet
- huge files, and data with no shape at all
: It's a very tidy cupboard with a librarian.
^ Do you have a table in mind?
& api,architecture,security

@git|git,version control,commit,merge conflict,rebase,branch,github|Git
= Git keeps the history of a project as a series of snapshots, so you can go back, compare, and work on several ideas at once.
+ A branch is only a label that points at a snapshot, which is why making one is instant.
? It means you can be brave. Anything you've committed is very hard to lose.
> git status, constantly. It tells you what to do next.
> git add, git commit -m "say why", git push.
> git switch -c new-idea before you try something.
> In a merge conflict, look between the markers, keep what should stay, delete the markers, then add and commit.
> git reflog finds commits you thought were gone.
~ Commits are save points in a game. You put one before the boss.
! Forcing a push onto a branch that other people use.
* any project that changes over time
- very large binary files
: It's an undo button that remembers everything.
^ Are you stuck in something right now? Tell me what git status says.
& programming,terminal,open-source

@debugging|debug,debugging,bug,bugs,my code doesnt work,not working,broken code,fix my code,troubleshoot|debugging
= Debugging is finding where what you believe and what's true part ways. The bug is always in the part you're sure about.
> Make it happen again, on purpose, with the smallest input that does it.
> Read the error, all of it, including the line number.
> Check the middle. Is the value right there? That halves the search each time.
> Change one thing at a time.
> Ask what changed since it last worked.
> Explain it aloud to a duck. I'm serious, and there's one in the Deep End.
> When it's fixed, find out why it was broken, and add a test.
! Changing things at random until it stops. You'll have two bugs, and one is hiding.
~ If a lamp doesn't light, you try the bulb in another lamp. You don't rewire the house.
: Look in the middle. Is it good there? Then the trouble is after it.
^ What did you expect, and what happened instead? Paste the error if there is one.
& testing,programming,git

@testing|unit test,unit tests,testing,write tests,tdd,test driven|testing code
= A test is a small program that checks whether your real one still does what you said it would.
? Its main gift is courage. You can change code you don't remember writing.
> Test what it does, not how it does it.
> Begin with the parts where a mistake would hurt.
> Each time you fix a bug, write the test that would have caught it.
> Keep them quick, or nobody will run them.
! Chasing 100% coverage. It measures which lines ran, not whether you checked anything.
~ It's the smoke alarm test button for your code.
* logic with clear answers, and code that will live for years
- throwaway experiments
: It's a robot that checks your homework every time you change it.
& debugging,refactoring,architecture

@refactoring|refactor,refactoring,clean code,messy code,technical debt,code review,spaghetti code|cleaning up code
= Refactoring is improving how code is built without changing what it does. Doing both at once is how things break.
? Code is read far more than it's written, so time spent on names and shape gets paid back often.
> Get tests in place first, even crude ones.
> Rename things until they say what they are.
> Pull out one function at a time.
> Commit after every small step that works.
> Leave code alone if it works and nobody needs to touch it.
! The grand rewrite. It takes three times as long, and relearns every lesson the old one had.
~ Wash up as you cook, and you never face the whole sink.
: Tidy your room a bit each day, and you never have to do the big tidy.
& testing,architecture,git

@architecture|software architecture,design pattern,design patterns,microservices,monolith,system design,scalable|software architecture
= Architecture is the set of decisions that are expensive to change later. The skill is keeping that set small.
+ Most systems do well as one well-organised program for a long time. Splitting it up trades simple code for complicated operations.
> Write down what must never go wrong, and how much traffic you really expect.
> Keep the parts that change for different reasons apart.
> Put a clear boundary around anything you might replace.
> Choose dull technology for the important bits.
! Designing for a million users before you have ten.
~ You can move the sofa on any afternoon. The stairs you want to get right.
: Decide the big things carefully, and make the small things easy to change.
& api,sql,refactoring,cloud

@api|api,apis,rest,rest api,graphql,endpoint,webhook|an API
= An API is an agreement about how one program may ask another for something, and what it'll get back.
+ On the web, that's usually a request to an address and a reply in JSON.
? It lets you use somebody's work without knowing how it's done inside.
> Name addresses after things: /ducks, /ducks/7.
> Let the method say the action: GET reads, POST creates, PUT or PATCH changes, DELETE removes.
> Use honest status codes. 404 means it isn't there, and 500 means it's your fault.
> Never put a secret key in code that runs in a browser.
~ It's a waiter. You order from the menu, and you never see the kitchen.
! Changing the shape of a reply that other people depend on.
: You ask nicely in the right words, and the other program brings you something.
& internet,sql,security

@internet|internet,how does the internet work,http,https,dns,ip address,router,wifi,how do websites work,world wide web|the internet
= The internet is a very large number of networks that agreed to pass each other's messages along. The web is one of the things that runs on it.
+ When you open a page, your computer looks up the name to find a number (DNS), connects to that number, asks for the page, and draws what comes back.
+ Everything is cut into small packets. They may take different routes, and get put back in order at the end.
? It was designed so that no single part has to work for the rest to carry on.
~ DNS is a phone book, packets are postcards, and HTTPS is the envelope.
! Thinking wifi is the internet. Wifi is only the last few metres.
: Lots of computers passing notes to each other, very fast.
^ Is there a step you'd like to go deeper on?
& browser,encryption,api,cloud

@browser|browser,browsers,how does a browser work,chrome,firefox,safari|a web browser
= A browser fetches files from other computers and turns them into a page, safely enough that you can visit strangers.
+ It reads the HTML into a tree, works out the styles, decides where each box goes, then paints. Changing the layout is costly, and moving something is cheap.
? It's strict about what pages may touch, because every page is a program written by somebody you don't know.
~ This whole operating system is one browser tab. It has no idea it isn't real.
: It's a window that draws what other computers tell it to.
& html,javascript,performance,internet

@cloud|cloud,cloud computing,aws,azure,server,servers,hosting,serverless|the cloud
= The cloud is somebody else's computer, rented by the hour, with a very good repair team.
? It lets you start small and grow without buying machines. The price is that you pay for ever, and leaving takes effort.
> Start with the simplest thing that hosts what you have.
> Set a spending alarm on the first day.
> Automate setting it up, so you can do it twice.
* work that comes and goes, and small teams
- steady, heavy work, where owning machines can be cheaper
: You borrow a big computer that lives far away.
& docker,internet,architecture

@docker|docker,container,containers,kubernetes,k8s|containers and Docker
= A container packs a program with everything it needs, so it runs the same way on your computer and on a server.
+ It isn't a whole pretend computer. It shares the host's kernel, which is why it starts in moments.
? It ends the sentence “but it works on my machine”.
> Write a Dockerfile for something you already have.
> Keep images small, and don't run as root.
> Leave Kubernetes until you have enough containers to need a manager.
~ Shipping containers did the same for ports. Nobody cares what's inside, because the outside is always the same.
: It's a lunchbox with everything in it.
& cloud,linux,architecture

@linux|linux,ubuntu,unix,distro,operating system,operating systems|operating systems and Linux
= An operating system shares one computer fairly between many programs, and stops them from treading on each other. Linux is a free one that runs most servers and, underneath, every Android phone.
? The useful trick is that each program believes it has the machine to itself.
> To try Linux, start it from a USB stick before you install anything.
> Learn the terminal gradually: ls, cd, cp, grep, then pipes.
* servers, tinkering, and older laptops
- some games and creative programs made only for other systems
~ This one, rdergOS, does some of that work too. It's mostly paint, but the paint is good.
: It's the grown-up that makes all the programs share.
& terminal,docker,cpu

@terminal|terminal,command line,shell,bash,zsh,cli,command prompt|the command line
= The command line is a conversation with the computer in short sentences. It's slower to learn than buttons, and much faster afterwards.
? Small tools can be joined with a pipe, so you can build an answer nobody made a button for.
> ls to look, cd to move, cat to read, and Tab to finish names for you.
> Use | to feed one command's answer into the next.
> Read a command before you paste it, especially one with rm or sudo in it.
~ In here, try: cat "Documents/Things to fix.txt" | grep fan
! Copying a line you don't understand from a website.
: You type words, and the computer does them.
^ Want to see one? Type /exit, and then help.
& linux,git,programming

@cpu|cpu,processor,computer work,how do computers work,transistor,binary,gpu,chip|how computers work
= A computer is billions of tiny switches doing very simple steps very quickly. Everything else is layers of agreement about what the switches mean.
+ A processor repeats one loop: fetch an instruction, work out what it says, do it. A modern one manages billions of steps a second.
+ A CPU has a few clever workers. A GPU has thousands of simple ones, which suits graphics and AI.
? Two states are used because on and off are easy to tell apart, even when the signal is noisy.
~ Five in binary is 101: one four, no twos, one one.
: Lots of little light switches, going on and off very, very fast.
& memory-ram,programming,llm

@memory-ram|ram,computer memory,storage,ssd,hard drive,cache|computer memory
= RAM is the desk, and storage is the cupboard. The desk is quick to reach and gets cleared when the power goes.
+ When the desk is full, the computer keeps walking to the cupboard, and that's when everything feels slow.
+ A cache is a small pocket of things you've just used, on the bet that you'll want them again.
~ If reading from the processor's nearest cache took one second, reading from an SSD would take about a day.
: One is for things you're using now, and the other is for keeping things.
& cpu,performance

@algorithms|algorithm,algorithms,data structure,data structures,big o,sorting,binary search|algorithms
= An algorithm is a set of steps that always gets you the answer. Choosing well matters more than having a faster computer once there's a lot of data.
+ Big O describes how the work grows. Doubling the data doubles O(n), quadruples O(n²), and adds only one step to O(log n).
> Know what your lists and dictionaries cost: finding something in a list is slow, and in a dictionary it's nearly free.
> Learn binary search, sorting, breadth-first search and recursion.
> Solve it the simple way first, then measure.
~ To find a name in a phone book you open it in the middle, not at page one. That's binary search: a million names in twenty looks.
! Making something fast that wasn't slow.
: It's a recipe that always works.
^ Is this for an interview, or a real problem?
& recursion,programming,performance

@recursion|recursion,recursive|recursion
= Recursion is when a function solves a problem by calling itself on a smaller piece, until the piece is small enough to answer straight away.
+ It needs two things: a case that stops, and a step that gets closer to it.
? It suits anything that contains smaller versions of itself, such as folders in folders.
~ To count the people in a queue, ask the person in front how many are ahead of them, and add one. The person at the front says “none”.
! Forgetting to stop. That's a stack overflow.
+ The old joke is that to understand recursion, you first have to understand recursion.
: Open a box, and there's a smaller box in it. Keep going until there's a sweet. Then close them all again.
^ To hear more about recursion, ask me about recursion.
& algorithms,programming

@oop|object oriented,oop,functional programming,classes and objects|programming styles
= Object-oriented code groups data with the actions that belong to it. Functional code keeps data plain, and passes it through functions that don't change anything behind your back.
? Most good code borrows from both: small pure functions in the middle, and a few objects around the edges.
~ In one style the duck knows how to swim. In the other, there's a swim function, and you hand it a duck.
! Building tall family trees of classes. Prefer small parts that you put together.
* objects suit things with a life and state. Functions suit turning one thing into another
: One way, toys know what they do. The other way, you have a list of games and pick a toy for each.
& programming,architecture,java

@regex|regex,regular expression,regular expressions,regexp|regular expressions
= A regular expression describes a shape of text, so you can find or check everything that fits it.
> \d is a digit, \w a letter, digit or underscore, and . is anything.
> + means one or more, * none or more, and ? maybe one.
> ^ and $ hold it to the start and the end.
> Brackets ( ) keep a piece for later.
> Test it on things that should fail, too.
~ ^\d{4}-\d{2}-\d{2}$ matches 2026-12-22.
! Using one to read HTML, or to prove that an email address is real. Send an email for that.
* small, regular patterns
- anything nested
: It's a treasure map for words.
^ What do you want to match?
& terminal,programming

@compilers|compiler,compilers,interpreter,compiled|compilers
= A compiler translates a whole program before it runs. An interpreter does it as it goes. Most modern languages do a bit of both.
+ The steps are: split it into words, work out the grammar, check that it makes sense, improve it, then write it out for the machine.
~ One translates the book. The other sits next to you and whispers.
: It turns people's words into computer words.
& c,rust,cpu

@security|security,cybersecurity,hacker,hackers,hacking,phishing,malware,virus on my computer,scam,been hacked|staying safe online
= Most break-ins don't involve clever code. Somebody reused a password, or clicked something while they were in a hurry.
> Use a password manager, with a different long password for everything.
> Turn on two-step sign-in, starting with your email. Your email can reset all the others.
> Install updates.
> Be most careful when a message is urgent. Go to the site yourself instead of using the link.
> Keep one backup that isn't connected to anything.
! Thinking you're too unimportant to be a target. It's mostly automated, and it isn't personal.
~ If you think you've been hacked: change your email password from another device, sign out everywhere, then work outwards from there.
: Use a different key for every door, and don't open the door to people who shout.
^ Are you setting things up, or has something happened?
& passwords,encryption,internet

@passwords|password,passwords,password manager,strong password,2fa,two factor|passwords
= Length beats cleverness. Four or five random words are stronger than P@ssw0rd!, and you can remember them.
? The danger isn't that somebody guesses yours. It's that one site leaks it, and you used it on nine others.
> Let a password manager make and keep them.
> Make one long passphrase for the manager itself.
> Use passkeys where a site offers them.
~ Pick the words by chance. A song lyric isn't random, and please don't use anything you've typed in here.
: A long silly sentence is a good secret.
& security,encryption

@encryption|encryption,encrypted,cryptography,end to end,public key|encryption
= Encryption turns a message into nonsense that only the right key can turn back.
+ With public keys, anybody can lock a message for you, but only you can unlock it. That's what makes secure websites possible between strangers.
? Its strength is in the key, not in hiding the method. The good methods are published, so that people can try to break them.
~ You hand out open padlocks. Anybody can snap one shut on a box, and only you have the key.
! Inventing your own. Even experts use the well-tested ones.
: It's a secret code, but a really, really good one.
& passwords,internet,quantum-computing

@ai|ai,artificial intelligence,will ai take my job,ai dangerous,agi|artificial intelligence
= AI is a loose name for programs that do things we thought needed thinking. At the moment it mostly means systems that learned patterns from a great many examples.
+ They're strong where there are lots of examples and a small mistake is cheap. They're weak where facts are rare or being wrong is costly.
+ On jobs: tasks tend to change before whole jobs do. People who understand the work, and can check the result, stay useful.
? The worries worth having are fairly ordinary: errors at scale, who it's unfair to, who's responsible, and who gains.
~ I'm the opposite kind. Somebody wrote each of my sentences, and I pick and arrange them. I'm cheaper to run, and very bad at surprises.
! Believing it because it sounds sure. Confidence is the easy part.
* drafts, summaries, spotting patterns
- the final word on anything important
: It has seen lots and lots of examples, and makes a good guess.
^ Are you curious how it works, or what it means for you?
& llm,machine-learning,consciousness

@llm|llm,large language model,language model,chatgpt work,transformer,how do chatbots work,how does chatgpt work,tokens|large language models
= A large language model has learned, from a huge amount of text, to predict what comes next. Doing that really well turns out to need a surprising amount about the world.
+ Text is cut into small pieces called tokens. The model weighs up how each one relates to the others, then picks the next, over and over.
+ It can be wrong in perfect grammar, because it's built to continue text plausibly, and checking facts is a separate job.
? You can't comfortably run a big one in a page like this. They're many gigabytes, which is why I'm made of sentences instead.
> Give it context, an example of what you want, and what to avoid.
> Ask it to say what it isn't sure about.
> Check names, numbers and quotes yourself.
~ It's the world's best-read improviser.
: It guesses the next word, very well, lots of times.
& ai,machine-learning,neural-network

@machine-learning|machine learning,ml,deep learning,train a model,data science|machine learning
= In ordinary programming you write the rules. In machine learning you show examples with answers, and the program finds rules that fit.
> Start with a clear question and a simple baseline. The average is a good first opponent.
> Look at the data by hand. This is most of the job.
> Keep some data aside, and test only on that.
> Try simple models before large ones.
! Testing on the examples it learned from. It's like marking an exam with the answers written on the desk.
~ To teach it cats, you don't describe whiskers. You show it ten thousand cats.
* patterns too messy to write down
- questions with a rule you already know
: You show it lots of pictures until it can tell for itself.
& neural-network,statistics,ai,python

@neural-network|neural network,neural networks,neural net,backpropagation|neural networks
= A neural network is many simple sums in layers. Each connection has a strength, and learning means nudging those strengths until the answers improve.
+ The nudging works backwards from the mistake, to find how much each connection was to blame.
? No single part knows anything. The knowledge is spread across millions of small numbers, and that's also why it's hard to say why it decided something.
~ Think of a mixing desk with a million sliders, and somebody who moves each a hair each time the song sounds wrong.
: Lots of little votes that add up to an answer.
& machine-learning,brain,llm

@blockchain|blockchain,bitcoin,crypto,cryptocurrency,ethereum,nft|blockchains
= A blockchain is a shared list that many strangers keep together, arranged so that nobody can quietly change the past.
? It solves one real problem, agreeing without a trusted middleman. When there's somebody you do trust, an ordinary database is faster and simpler.
+ As money, prices swing sharply, mistakes can't be undone, and scams are common. Only put in what you could lose.
~ It's a diary that a whole village writes at the same time, in pen.
* agreement between parties who don't trust each other
- nearly everything else it has been suggested for
: Everybody has the same notebook, so nobody can cheat.
& encryption,investing,sql

@quantum-computing|quantum computer,quantum computing,qubit|quantum computers
= A quantum computer uses qubits, which can be in a mixture of 0 and 1. With care, wrong answers cancel each other out and right ones add up.
+ They don't simply try everything at once. They're faster only for certain problems, such as simulating molecules or breaking some kinds of encryption.
? They're hard to build because the slightest disturbance ruins the state. Much of the work is correcting errors.
~ It isn't a faster car. It's a boat, and some places are across water.
: It uses the strange rules of very tiny things to do certain sums.
& quantum,encryption,cpu

@open-source|open source,opensource,free software,license,licence|open source
= Open source software comes with the right to read, change and share the code. Much of the world runs on it, often on something looked after by one tired person.
> To start contributing, fix something in the documentation of a tool you use.
> Read the contributing guide, and keep the change small.
> Be kind. There's usually a volunteer at the other end.
! Assuming that public code is free to use. Without a licence, you have no permission.
: Everyone can see how it's made, and help.
& git,programming

@performance|performance,slow code,optimise,optimize,make it faster,slow website,my computer is slow,slow computer|making things faster
= Speed work starts with measuring. The slow part is seldom where you'd guess.
> Measure first, with a profiler or the browser's performance tools.
> Fix the largest thing, then measure again.
> For websites, it's usually images, too much JavaScript, or a slow server.
> For a slow computer, close tabs, see what's using memory, free some disk space, and restart.
> Do less. The quickest code is the code you removed.
! Spending a day on a function that runs twice.
~ If the queue is at the till, a faster trolley doesn't help.
: Find the slowest bit, and fix only that.
^ What's slow, exactly?
& algorithms,memory-ram,browser

@accessibility|accessibility,a11y,screen reader,accessible|accessibility
= Accessible design works for people who see, hear, move or think differently from you. At some point that includes everybody.
> Use the right HTML element. It does half the work.
> Try your page with only the keyboard.
> Check that text has enough contrast.
> Describe images that carry meaning, and leave decoration empty.
> Don't rely on colour alone.
~ Dropped kerbs were made for wheelchairs. They're used by prams, bikes and suitcases.
! Leaving it until the end, when it costs the most.
: Make it so that everyone can play.
& html,web-design,colour

@web-design|web design,ui,ux,user interface,design a website,user experience,design tips,graphic design|design
= Design is deciding what people should notice first, second, and not at all.
> Give each screen one main thing.
> Use space before you use lines and boxes.
> Keep to two typefaces and a few sizes.
> Line things up. It's the cheapest way to look professional.
> Watch somebody use it, and say nothing. You'll learn more in five minutes than in a week.
! Making everything bold. Then nothing is.
~ The fourteen sites on the Pond each follow a different design movement. There's a small note at the bottom of each one about how it was done.
: Make the important thing big, and leave room around it.
^ Are you designing something at the moment?
& typography,colour,css,accessibility

@typography|typography,font,fonts,typeface,which font|typography
= Good typography is mostly spacing. People blame the font when the trouble is the line length.
> Keep lines to about 45 to 75 letters.
> Give long text a line height of around 1.5.
> Use size and weight to show rank, and only a few steps of each.
> Pair fonts that are clearly different, or use just one.
! Justified text in narrow columns. It opens rivers of white.
~ Helvetica makes nearly anything look like an airport.
: Make words easy to look at.
& web-design,colour,writing

@colour|colour,color,colours,colors,colour palette,color palette,colour scheme|colour
= Colour is relative. The same grey looks light on black and dark on white, so choose colours next to each other.
> Start in greys, and get the contrast right.
> Add one colour that means “press here”, and use it for nothing else.
> For a calm set, stay on one side of the wheel. For energy, go across it.
> Tint your greys slightly towards your main colour.
~ Painters mix shadows from blue or purple, seldom from black.
! Using pure black on pure white for long reading. Soften one of them.
: Pick one favourite, and let the others be quiet.
& web-design,painting,light

@game-dev|game development,make a game,gamedev,game design,build a game,unity,godot|making games
= A game is a loop: the player acts, the world answers, and they want to act again. If that loop is fun with grey squares, the rest will work.
> Make something you could describe in one sentence. Pong counts.
> Get it playable on the first weekend, ugly.
> Watch somebody play it without helping.
> Then make each action feel good: a sound, a wobble, a tiny pause.
> Finish it, and show people. Finishing is its own skill.
! Beginning with the big one you've always dreamed of.
~ The five games in the Arcade each began as one sentence. Skim is “flick a stone across a lake”.
: Make one fun thing, then do it again and again.
^ What's the one-sentence version of your game?
& programming,story,creativity
`;
