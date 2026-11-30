(function(){
'use strict';
/* Per-chapter notes: idea points, backstory, before/after, and a reading of the formula tied to the picture.
   v: [symbol, what it is, where it is in the picture] */
/* [KB:DATA notes] */
window.NN.CONTENT = {
/* [KB:DATA notes knn] */
'knn':{
 idea:['Keep every labelled example and do no training at all.','To classify a new point, find the k examples closest to it and let them vote.','Closeness is plain distance, so the method works for any data you can measure.'],
 story:'In 1951 Evelyn Fix and Joseph Hodges wanted a classifier that did not assume the data followed a neat bell curve. Their answer was simply to trust the nearest examples. Cover and Hart showed in 1967 that this simple rule is never more than twice as wrong as the best possible one.',
 before:'Statistics that first assumed the shape of the data.', after:'The same "find the nearest" idea powers embedding search and retrieval in today’s chat assistants.',
 brief:'The prediction is whichever label wins among the k nearest points, using straight-line distance.',
 v:[['x','the new point','the question-mark dot'],['k','how many neighbours vote','the slider, and the ringed points'],['d','straight-line distance','the circle reaches the k-th nearest point'],['ŷ','the winning label','the colour the question mark takes']]},
/* [KB:DATA notes decision-tree] */
'decision-tree':{
 idea:['Ask one yes/no question about one feature, then split the data in two.','Keep splitting each part until the parts are pure or the tree is deep enough.','Each split is chosen to make the groups as unmixed as possible.'],
 story:'In the 1980s Breiman’s CART (1984) and Quinlan’s ID3 (1986) made machines produce rules a person could read. Doctors and banks liked that every answer came with its own chain of questions.',
 before:'Hand-written expert rules that took months to collect.', after:'Forests and boosted trees, still the best tools for spreadsheet-style data today.',
 brief:'Gini impurity measures how mixed a region is. Zero means one colour only. The tree picks the split that lowers it most.',
 v:[['pₖ','share of class k inside a region','the mix of dots inside one shaded box'],['Σ pₖ²','chance two random picks agree','high when a box is mostly one colour'],['Gini','1 minus that chance','what each red split line tries to shrink']]},
/* [KB:DATA notes k-means] */
'k-means':{
 idea:['Nobody labels the data. The algorithm has to find the groups itself.','Each point joins its nearest centre, then each centre moves to the middle of its points.','Repeat the two steps until nothing moves.'],
 story:'Stuart Lloyd devised it at Bell Labs in 1957 to compress telephone signals into a few levels. James MacQueen gave it the name k-means in 1967. It became the go-to way to find structure in unlabelled data.',
 before:'Grouping by eye, or with hand-picked thresholds.', after:'Clustering embeddings and the "codebooks" some image and audio models use.',
 brief:'Each centre is the average of the points currently closest to it. That one rule, repeated, settles the groups.',
 v:[['μₖ','centre of group k','the crosses'],['points nearest μₖ','the group’s members','dots sharing a shade'],['k','number of groups','the slider']]},
/* [KB:DATA notes pca] */
'pca':{
 idea:['Real data often spreads mostly along a few directions.','PCA finds the single direction where the points spread the most.','Keeping only that direction squeezes the data while losing the least information.'],
 story:'Karl Pearson described it in 1901 as finding the line that fits a cloud of points best. Harold Hotelling rediscovered it in 1933 for psychology test scores. It is one of the oldest ideas in this tour, and still in daily use.',
 before:'Looking at one measured variable at a time.', after:'Compressing data, and flattening embeddings into 2D maps you can look at.',
 brief:'Choose the unit-length direction v that makes the projected points as spread out as possible.',
 v:[['X','the data points','the black dots'],['v','a direction of length 1','the red line'],['Xv','each point projected onto the line','red dots on the line, with ticks for what is lost'],['Var','spread of those projections','the chart; its peak is the answer']]},
/* [KB:DATA notes neuron] */
'neuron':{
 idea:['A neuron multiplies each input by a weight and adds everything up.','A bias shifts the total up or down before it moves on.','Learning only ever means changing these weights and biases.'],
 story:'In 1943 Warren McCulloch and Walter Pitts proposed that a brain cell could be modelled as a tiny adding machine that fires when its total passes a threshold. It was the first mathematical neuron, and every model in this tour still uses it.',
 before:'Biology describing neurons, with no way to compute with them.', after:'The perceptron added a way for the weights to learn.',
 brief:'The output is a weighted sum of the inputs plus a bias. Big weights make an input matter more, and negative weights subtract.',
 v:[['xᵢ','an input value','the circles on the left'],['wᵢ','that input’s weight','wire thickness; black adds, grey subtracts'],['b','the bias','the grey block in the stacked bar'],['y','the total','the red line on the bar']]},
/* [KB:DATA notes activations] */
'activations':{
 idea:['After the sum, each neuron passes its total through a bend.','Without bends, any stack of layers collapses into one straight line.','The shape of the bend changes how easily a deep network learns.'],
 story:'Early networks used the hard step, then the smooth sigmoid so slopes could be computed. Deep networks with sigmoids learned painfully slowly, because their slopes shrink to almost nothing. The plain ReLU, popularised around 2010 to 2012, fixed much of that and helped start the deep learning boom.',
 before:'The perceptron’s hard yes/no step.', after:'ReLU and its cousins inside almost every modern network.',
 brief:'The activation φ takes the weighted sum and returns the neuron’s output.',
 v:[['Σwᵢxᵢ + b','the neuron’s total','the input along the bottom axis'],['φ','the bend: step, sigmoid, tanh or ReLU','the red curve'],['a','what the neuron passes on','the height of the red dot']]},
/* [KB:DATA notes perceptron] */
'perceptron':{
 idea:['One neuron plus a step gives a yes/no answer.','When it is wrong, nudge the weights toward the right answer.','It can only separate groups that a straight line can split.'],
 story:'Frank Rosenblatt built the Mark I Perceptron in 1958, a machine that learned to recognise simple shapes, and the press predicted thinking machines. In 1969 Minsky and Papert proved a single perceptron cannot even learn XOR. Funding dried up in what became the first AI winter.',
 before:'McCulloch and Pitts’ neuron, which could compute but not learn.', after:'Stacking neurons in layers, trained with backpropagation, broke the straight-line limit.',
 brief:'The perceptron draws a line where w·x + b = 0. One side answers 9 and the other answers 0.',
 v:[['x','a point’s two numbers','each dot’s position'],['w','two weights','set the tilt of the red line'],['b','bias','slides the line'],['step','yes if above zero','which side of the line the dot is on']]},
/* [KB:DATA notes loss] */
'loss':{
 idea:['A model needs one number that says how wrong it is.','Square every miss, so big misses count much more than small ones.','Average the squares. That number is the loss, and lower is better.'],
 story:'Adrien-Marie Legendre published the least-squares method in 1805 to fit comet orbits, and Gauss justified it soon after. Fitting a line by least squares is exactly what statisticians call linear regression, and it is what this chapter shows.',
 before:'Fitting lines by eye.', after:'Every network in this tour is trained by pushing a loss down. Language models use a cousin called cross-entropy.',
 brief:'This is mean squared error, the loss behind linear regression.',
 v:[['yᵢ','a real value','each black dot'],['ŷᵢ','the line’s prediction there','where the black line passes'],['(yᵢ − ŷᵢ)²','one squared miss','each red square'],['L','the average square','the red dot on the valley chart']]},
/* [KB:DATA notes gradient-descent] */
'gradient-descent':{
 idea:['The loss is a landscape, and we want its lowest point.','The slope where we stand says which way is downhill.','Take a small step that way, then measure again.'],
 story:'Augustin-Louis Cauchy described the method in 1847 for solving astronomy equations. Robbins and Monro showed in 1951 it still works with noisy slopes from small samples. That noisy version, stochastic gradient descent, trains nearly every model today.',
 before:'Solving equations exactly, which is impossible for big models.', after:'Variants such as Adam (2014) that adapt the step size.',
 brief:'Each step moves the weight against the slope, scaled by the step size.',
 v:[['w','current weight','the red ball’s position'],['∇L(w)','slope of the loss there','the short red tangent'],['η','step size','the slider; too big and it bounces'],['←','replace w with the new value','the dashed next-step arrow']]},
/* [KB:DATA notes backpropagation] */
'backpropagation':{
 idea:['A deep network has many weights hidden inside it.','Send the output error backward, layer by layer, using the chain rule.','Each weight learns how much it contributed and moves by that much.'],
 story:'Hidden layers were useless until there was a way to know how to adjust them. Seppo Linnainmaa found the maths in 1970 and Paul Werbos proposed it for networks in 1974. Rumelhart, Hinton and Williams made it famous in 1986, and multi-layer networks finally became trainable.',
 before:'Single-layer perceptrons, stuck with straight lines.', after:'Every deep network today, computed automatically by software.',
 brief:'The chain rule: the effect of a deep weight is the product of the effects along the path to the output.',
 v:[['∂L/∂y','how the loss changes with the output','the red ring on the output'],['∂y/∂a','how the output changes with the hidden value','one step back along the wires'],['∂a/∂w₁','how the hidden value changes with the first weight','the first column of wires'],['product','blame for w₁','grey pulses flowing back, then weights updating']]},
/* [KB:DATA notes neural-network] */
'neural-network':{
 idea:['Stack layers of neurons, each feeding the next.','With bends between layers, the network can draw curved boundaries.','Training finds all the weights at once with backpropagation and gradient descent.'],
 story:'In 1989 George Cybenko proved that one hidden layer with enough neurons can approximate almost any smooth function. Networks still needed far more data and computing power than existed, which only arrived in the 2000s.',
 before:'The perceptron and its straight line.', after:'Specialised networks for images, sequences and text, all built on this one.',
 brief:'The input passes through three weighted sums, each followed by a bend.',
 v:[['x','a point’s position','each dot'],['W₁, W₂, W₃','weight matrices for each layer','set by the hidden-neurons slider'],['σ','the bend after each layer','why the boundary can curve'],['ŷ','the network’s answer','shading: darker inside the ring, lighter outside']]},
/* [KB:DATA notes dropout] */
'dropout':{
 idea:['A big network can memorise its training examples instead of learning the pattern.','You spot it when error on new data climbs while training error keeps falling.','Dropout switches random neurons off in training so none can lean on one partner.'],
 story:'As networks grew in the 2000s, overfitting became the main obstacle. Hinton’s group introduced dropout in 2012, and it helped the AlexNet image model win ImageNet that same year.',
 before:'Stopping training early, or penalising big weights.', after:'Standard in most networks. Large language models also rely on huge datasets.',
 brief:'Multiply each hidden value by a random 0 or 1, then scale the survivors up so the average stays the same.',
 v:[['h','a hidden neuron’s value','each circle'],['m','random on/off mask','neurons with a red slash are off'],['p','chance of switching off','the drop-chance slider'],['1/(1−p)','scale-up for survivors','keeps the signal the same size on average']]},
/* [KB:DATA notes cnn] */
'cnn':{
 idea:['Pictures have local patterns: edges, corners, textures.','A small window of weights slides over the image and reuses the same weights everywhere.','Stacked layers combine edges into shapes and shapes into objects.'],
 story:'Kunihiko Fukushima’s neocognitron (1980) copied the layered visual cortex. Yann LeCun trained convolutional networks with backpropagation to read handwritten digits on cheques in 1989. AlexNet’s 2012 ImageNet win started the deep learning boom.',
 before:'Hand-designed image features.', after:'Vision models, and the image encoders inside multimodal AI.',
 brief:'Each output cell is the sum of a 3×3 patch of the image times the 3×3 filter.',
 v:[['I','the image','left grid'],['K','the filter','the 3×3 numbers'],['(i, j)','window position','the red square'],['(I∗K)(i, j)','one output cell','right grid; red is a match, grey the opposite']]},
/* [KB:DATA notes bpe] */
'bpe':{
 idea:['Models cannot read letters directly, so text is split into tokens.','Start from single characters and merge the most common neighbouring pair.','Frequent words become one token; rare words stay as pieces.'],
 story:'Philip Gage invented byte-pair encoding in 1994 as a file-compression trick. Sennrich and colleagues reused it for translation in 2016, so rare words were never "unknown". GPT-2 and most later language models adopted it.',
 before:'Fixed word lists, where any new word became "unknown".', after:'The tokenizer at the front of every modern language model.',
 brief:'Count every adjacent pair of symbols, merge the most frequent one into a new symbol, repeat.',
 v:[['a, b','two neighbouring symbols','chips that glow before merging'],['count','how often the pair appears','weighted by each word’s × number'],['merge','the new token','a red-outlined chip']]},
/* [KB:DATA notes embeddings] */
'embeddings':{
 idea:['Each token becomes a list of numbers: a point in space.','Training moves words used in similar ways close together.','Directions can carry meaning, such as male to female.'],
 story:'Linguists in the 1950s argued that a word is known by the company it keeps. Bengio’s 2003 neural language model learned such vectors, and Mikolov’s word2vec (2013) made them fast enough to train on billions of words.',
 before:'Words as unrelated ID numbers.', after:'Every token in a Transformer starts as an embedding. Search engines compare them to find related text.',
 brief:'Adding and subtracting word vectors moves around the map, and the arithmetic often lands near a meaningful word.',
 v:[['king, man, woman','word vectors','dots on the map'],['woman − man','a direction','the grey arrow'],['king − man + woman','that direction applied to king','the red arrow'],['≈ queen','nearest word to where it lands','the circled dot']]},
/* [KB:DATA notes rnn] */
'rnn':{
 idea:['Read a sentence one word at a time.','Keep a memory vector and update it with each new word.','The same weights are reused at every step.'],
 story:'Jeffrey Elman’s 1990 simple recurrent network showed a network could learn grammar-like patterns over time. But Sepp Hochreiter (1991) and Yoshua Bengio (1994) showed the memory fades: early words are almost forgotten by the end of a long sentence.',
 before:'Networks that saw a whole fixed-size input at once.', after:'The LSTM added gates to protect the memory.',
 brief:'The new memory mixes the old memory and the current word, then squashes the result with tanh.',
 v:[['hₜ','memory after this word','glow inside each cell'],['hₜ₋₁','memory from the previous word','the pulse arriving from the left'],['xₜ','the current word','the word under the cell'],['W, U','memory and input weights','the carry-over slider stands in for W']]},
/* [KB:DATA notes lstm] */
'lstm':{
 idea:['Add a protected memory lane that runs alongside the network.','Gates decide what to forget, what to write and what to read out.','Important words can now survive across long sentences.'],
 story:'Hochreiter and Schmidhuber proposed the LSTM in 1997 to fix the fading memory of RNNs, and Gers added the forget gate in 2000. LSTMs powered speech recognition and Google Translate until Transformers arrived.',
 before:'Plain RNNs with fading memory.', after:'Transformers, which look at all words at once instead of passing a memory along.',
 brief:'The new memory is the old memory times the forget gate, plus new information times the input gate.',
 v:[['cₜ','memory lane after this word','red dots on the lane'],['fₜ','forget gate, 0 to 1','first small bar under each cell, and the forget slider'],['iₜ','input gate','second small bar, and the "write dog" slider'],['gₜ','candidate new information','what this word offers to store'],['⊙','multiply each pair of numbers','how gates scale the memory']]},
/* [KB:DATA notes softmax] */
'softmax':{
 idea:['A network outputs raw scores that can be any size.','Softmax turns them into probabilities between 0 and 1 that add up to 1.','Bigger scores get exponentially bigger shares.'],
 story:'The formula comes from 19th-century physics: Boltzmann used it for how energy spreads over molecular states. John Bridle named it softmax for neural networks in 1990. Temperature, borrowed from the same physics, controls how sharp the shares are.',
 before:'Picking the single highest score, with no idea of confidence.', after:'Used inside attention and at the output of every language model.',
 brief:'Raise e to each score, then divide by the total so the shares add up to one.',
 v:[['zᵢ','raw score for option i','the small score marks'],['e^zᵢ','exponential, always positive','why bigger scores win much more'],['Σ e^zⱼ','total over all options','the stacked bar at the bottom'],['pᵢ','probability of option i','each bar']]},
/* [KB:DATA notes transformer] */
'transformer':{
 idea:['Every word looks at every other word at the same time.','A query from one word is matched with keys from all words, and softmax turns matches into attention shares.','Words then mix in each other’s information by those shares.'],
 story:'Bahdanau, Cho and Bengio added attention to translation in 2014, so a model could look back at the right source word. In 2017 Vaswani and colleagues at Google removed recurrence entirely in "Attention Is All You Need". Without step-by-step reading, training could run in parallel on huge datasets.',
 before:'RNNs and LSTMs reading one word at a time.', after:'The core of GPT, Claude, Gemini and nearly every modern language model.',
 brief:'Score how well each query matches each key, scale, softmax into shares, then take that weighted mix of values.',
 v:[['Q','queries: what each word looks for','rows of the grid'],['K','keys: what each word offers','columns of the grid'],['QKᵀ/√d','match scores, scaled','before softmax'],['softmax','turns a row into shares adding to 100%','brightness of each square'],['V','values: information to mix in','what flows along each arc']]},
/* [KB:DATA notes llm] */
'llm':{
 idea:['Stack many Transformer layers and train them on a vast amount of text.','The only job is predicting the next token, again and again.','Knowledge, grammar and reasoning patterns emerge from that one task.'],
 story:'OpenAI’s GPT (2018) showed that pre-training on raw text and then adapting works well. Kaplan and colleagues (2020) found that loss falls predictably as models, data and compute grow. Scaling became the strategy, and ChatGPT brought it to the public in 2022.',
 before:'Separate models built for each language task.', after:'Assistants, coding tools and agents built on one general model.',
 brief:'The final hidden vector is turned into one score per vocabulary word, and softmax turns those into next-word odds.',
 v:[['h','final hidden vector for the last word','the model’s summary of "…because it was"'],['W','output weights','one row per vocabulary word'],['Wh','a score for every word','before the bars'],['P(next word)','next-word odds','the bars; one is drawn and added']]},
/* [KB:DATA notes decoding] */
'decoding':{
 idea:['The model only gives odds. Something must choose the actual words.','Beam search keeps the few best partial sentences at each step.','Sampling draws at random, with top-k and temperature limiting how wild it gets.'],
 story:'Beam search came from 1970s speech recognition, including CMU’s Harpy system. When open-ended text generators arrived, pure beam search produced dull, repetitive text. Top-k (Fan et al., 2018) and nucleus sampling (Holtzman et al., 2019) brought variety back.',
 before:'Always taking the single most likely word.', after:'Every chat assistant, which picks with sampling settings like these.',
 brief:'A whole sentence’s score is the sum of the log-odds of its words, so probabilities multiply along the path.',
 v:[['wₜ','word chosen at step t','each node in the tree'],['P(wₜ | w<ₜ)','odds of that word given the earlier ones','numbers on the nodes'],['Σ log','combine along the path','the path score; the best path is highlighted'],['k, temperature','sampling limits','the dashed cut line and bar shapes']]},
/* [KB:DATA notes rlhf] */
'rlhf':{
 idea:['A raw language model imitates the internet, good and bad.','People compare pairs of answers and pick the better one.','A reward model learns those tastes, and the language model is tuned toward higher reward.'],
 story:'Christiano and colleagues (2017) trained agents from human comparisons instead of hand-written rewards. OpenAI’s InstructGPT (2022) applied it to language models, and it is a key reason chat assistants feel helpful rather than random.',
 before:'Models tuned only on example answers.', after:'Preference training methods across modern assistants, alongside newer variants.',
 brief:'The chance a person prefers A over B grows with the gap between their reward scores. This is the Bradley–Terry model from 1952.',
 v:[['A, B','two candidate answers','the two cards'],['r(A), r(B)','reward scores','learned from every vote'],['σ','squashes the gap into a 0–1 chance','a gap of 0 means 50/50'],['P(A ≻ B)','chance A is preferred','pushes the style bars']]},
/* [KB:DATA notes gan] */
'gan':{
 idea:['A generator makes fakes and a discriminator judges real versus fake.','Each improves by beating the other.','When the judge can no longer tell, the fakes match the real data.'],
 story:'Ian Goodfellow proposed GANs in 2014, reportedly sketching it after a discussion with colleagues in a Montreal bar. They produced the first strikingly realistic synthetic faces, up to StyleGAN in 2018. They were hard to train, though, and diffusion models later overtook them.',
 before:'Blurry images from simpler generators.', after:'Diffusion models, which proved steadier.',
 brief:'The judge maximises its score at telling real from fake while the forger minimises it.',
 v:[['x','a real sample','the solid black curve and its dots'],['z','random noise fed to the forger','where each fake starts'],['G(z)','a fake','the grey curve and grey dots'],['D(·)','judge’s "real" score','the S-shaped line']]},
/* [KB:DATA notes diffusion] */
'diffusion':{
 idea:['Add noise to pictures step by step until only static is left.','Train a network to predict the noise at any step.','To create, start from static and remove the predicted noise a little at a time.'],
 story:'Sohl-Dickstein and colleagues borrowed the idea from heat diffusion in physics in 2015. Ho, Jain and Abbeel made it work well in 2020, and running it on compressed images made Stable Diffusion (2022) fast enough for a home computer.',
 before:'GANs, sharp but unstable to train.', after:'Most image, video and audio generators, guided by text prompts.',
 brief:'Training compares the real noise with the network’s guess. The second line says how a noisy picture is mixed.',
 v:[['x₀','the clean picture','the finished poppy'],['xₜ','picture at step t','the big image as it cleans'],['ε','the noise added','the static'],['εθ(xₜ, t, text)','network’s noise guess, steered by the prompt','what is removed each step'],['ᾱ','share of picture left at step t','"noise left" in the corner']]},
/* [KB:DATA notes a-star] */
'a-star':{
 idea:['Search a map for the shortest path from start to goal.','Rank each square by steps taken plus a guess of steps remaining.','A good guess skips most of the map and still finds the best path.'],
 story:'Peter Hart, Nils Nilsson and Bertram Raphael created A* in 1968 so the SRI robot Shakey could plan routes around a room. It remains the standard for route-finding in games and maps.',
 before:'Dijkstra’s 1959 method, which floods in every direction.', after:'Planning in games, robotics and navigation, and the idea of guided search in agents.',
 brief:'Each square’s priority is the cost so far plus an estimate of the cost to go.',
 v:[['n','a square','each cell'],['g(n)','steps already taken','grows outward from the start dot'],['h(n)','guess of steps left','straight-line grid distance to the goal'],['f(n)','priority','shaded cells are the ones explored']]},
/* [KB:DATA notes mcts] */
'mcts':{
 idea:['When a game is too big to search fully, sample it.','Play many random games from promising moves and count wins.','Balance exploiting good moves with exploring untested ones.'],
 story:'Rémi Coulom introduced Monte Carlo tree search in 2006, and Kocsis and Szepesvári added the UCT formula the same year. Go programs leapt forward. In 2016 DeepMind’s AlphaGo combined it with neural networks to beat world champion Lee Sedol.',
 before:'Hand-tuned game-tree search, which failed at Go.', after:'AlphaZero, and planning ideas reused in reasoning models.',
 brief:'Pick the move with the best mix of win rate and curiosity bonus.',
 v:[['w/n','wins over visits','numbers under each node'],['c','exploration weight','the explore slider'],['√(ln N / n)','curiosity bonus, large when rarely tried','why new branches get visits'],['UCB','score used to choose','the red path picks the highest']]},
/* [KB:DATA notes agent-loop] */
'agent-loop':{
 idea:['An agent wraps a language model in a loop with tools.','Think about the next step, act with a tool, observe the result, repeat.','The loop stops when the goal is met, or a limit is hit.'],
 story:'Researchers found in 2022 (ReAct, Yao et al.) that letting a model write its reasoning and then call tools beat doing either alone. Tool-use training followed (Toolformer, 2023). Today’s agents in Claude, Copilot and ChatGPT all run this cycle.',
 before:'Chatbots that only answered one message at a time.', after:'Agents that research, code and operate apps over many steps.',
 brief:'Each next action is the model’s prediction given the goal and everything seen so far.',
 v:[['aₜ','next action','the Act step and its tool call'],['goal','what the user asked','the first log line'],['history<ₜ','all earlier thoughts and observations','the growing log'],['LLM','next-word prediction','every Think step']]}
};
})();
