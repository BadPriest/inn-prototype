Dangling bits: 
- The placed "equipments" (reference henceforth by: hardware) should not have contracted names: they should display their whole names. "Gar" to "Garnishes", "Pot-belly" to "Pot-belly heater", etc. The UI should leave the user with no doubts about what an equipment is and does. 
- Placing items: 
  - we should have a key to do it (not just from Desk)
  - Navigating to the borders of the room with the items to place should pan the camera
  - Zoom should also work (controllers and mouse)
  - We should be able to select what to place
- Heating hardware should show, when placing, the area of effect when in full force. 

New Game experience 
- Onboarding: 
  - There should be a very unique, our-version of a, "wizard" to setup the game experience. I'm thinking of the player drawing cards, and they being laid out in order. At the end, we present the laid out cards as a way to summarize the decisions made. The choices to make are: 1. Where to settle the Inn; 2. What size is the Inn (small is default); 3. What season to open the Inn; 4. Play the tutorial or not. 

  I am uncertain as to how exactly the UI should look like. But one thing is certain: at each decision, the player has to be prompted with the full decision information, plus clear direction. I.e.: title is "Where is your Inn located?", subtitle is "This choice affects the kind and number of patrons visiting your tavern, the weather, available supplies and delivery times". At this point, the cards with the choices should be presented to the user. They should be great in size; all options should fit on most screens at once, if not, let's try a horizontal carrousel with the focused card being at the center, and the cards to the left/right tucked beneath the focused one. The player selects by clicking a card directly (say so at the bottom, visibly), or navigating through with the controller. They apply the card and the card then animates: translating up until it disappears beyond the top-border of the game window; at which point, at the surface where the choice cards are being laid out, in its particular slot, that selected card animates translating from top to bottom. As this happens, the other choice cards translate down, as if the hand holding them was lowering. 
  
  The choices-made-surface should be "further away" or "down", such that the cards are smaller there. 

  Then, the next choice appears, the drawn hand discards and receives a new hand, so on and so forth. 

  At the end, the choices-made-surface will have it's slots filled with cards the player chose. 
    
  General notes: 
  - The idea here is not merely "being cute", but introducing pause and animation to make SURE the users read and play the cards they choose—as well as putting in their heads the main game language: card games. 

  Open questions: 
  - How to "go back/forth" on choices you've made (just "rewind the animation", animating the replaced hand somehow?)


--- 

Findings: 
- Make the desk use 2 spaces, ending at the window (where the Wardrobe is now). Push the wardrobe one square, to the corner
- The initial card, with the game basics (Welcome) should also be in this new format—but moved to the end: if the user selects tutorial, then this is presented at the end of the tutorial. If the player has not played the tutorial, then this is presented after they made all choices and hit: start game. The message should change to accomodate a "congratulations" message (such as there is now at the end of the current tutorial), or a "here you go" message, depending on the tutorial choice. 
- There should be a new start menu with "new game", "continue", "options", and we could think of "feedback", sending an email to me (if possible). No need to add the feedback option just yet, tho. Pressing this "new game" displays a UI that says what the game is about, and allows the player to move on to choosing their Inn's details. Not specifics (such as time of day, etc). 
- ![alt text](image.png) -> spring card is blurry
- A new game needs to start with some music. No more "all sounds fade in at the start": play BGM, let sfx have the default sound. Only such initial fade-in that should exist is the weather sounds or outside-loops. 

---
Findings 2
- The "a new game" "The Travelling Inn" UI is not the best - hard to know instantly what to do (since all cards are similar). 
- The card "choose your inn" icon's is just... not great, either. It's a jester, should be something more eloquent and related to the card. 
- The fact we present 4 cards that have blocked interaction right at the start of the process, is not good. 

We should have a read-only UI for this "a new game" ui, with a clear UI. Maybe the 4 cards are presented differently, and the only true interactible card stays in that current shape. Come up with something there. 

- Weather sounds should ONLY come in AFTER we got IN the tavern. Makes no sense to hear a storm sound while I'm choosing where the tavern will settle. 
- at the side of the table where the option cards are set, we should have a button to "choose default start": town centre, small, spring, show me. Cards animate going there, and the options are presented to the user .
- I figured out the blurry card: when we hover over the cards in the "this is your inn" UI, they blur but they don't scale/animate. Something wrong there. 
