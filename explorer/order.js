(function(){
'use strict';
const NN=window.NN, X=NN.extra;
const all={}; NN.algos.concat(NN.models).forEach(d=>{ all[d.id]=d; }); Object.keys(X).forEach(k=>{ if(X[k]&&X[k].id) all[X[k].id]=X[k]; });
X._beam=NN.algos.find(d=>d.id==='beam-search'); X._topk=NN.algos.find(d=>d.id==='top-k');
/* [KB:DATA acts] The eight acts: name and one-line summary */
NN.ACTS=[
 {name:'Learning from examples', say:'No neurons yet. Four ways a computer learns patterns straight from data.'},
 {name:'The neuron', say:'The single building block behind every model that follows.'},
 {name:'How networks learn', say:'Measure the mistake, find the downhill direction, adjust every weight, avoid memorising.'},
 {name:'Seeing', say:'Networks that look at pictures through small sliding windows.'},
 {name:'Reading sequences', say:'From letters to tokens to meaning, and how models keep track of context.'},
 {name:'Language models today', say:'Predict the next word, choose one, and learn from human feedback.'},
 {name:'Making images', say:'Two ways to generate pictures: a contest and a clean-up.'},
 {name:'Planning and agents', say:'Searching ahead, and putting a language model in a loop with tools.'}];
/* [KB:DATA chapter-order] Chapter order, act, overrides of name/tips */
const O={
 'knn':{act:0,short:'k-NN'}, 'decision-tree':{act:0}, 'k-means':{act:0}, 'pca':{tips:'<b>Watch the chart.</b> The red line sweeps round the cloud. Thin ticks show the distance from each point to the line, and the chart underneath tracks how much spread the line keeps at each angle. The peak, marked with a star, is the first principal component. Drag on the picture to turn the line yourself.',act:0},
 'neuron':{act:1,tag:'New'}, 'activations':{act:1,tag:'New'}, 'perceptron':{tips:'<b>Try this.</b> Red pulses carry each point\u2019s numbers through the neuron on top. Every time the neuron gets a point wrong, the line swings toward fixing it. Tap the plot to ask it about a new point. Drag the sliders to take over by hand.',act:1,cap:'One neuron, one straight cut'},
 'loss':{act:2,tag:'New'}, 'gradient-descent':{act:2}, 'backpropagation':{tips:'<b>Watch the loop.</b> Black pulses are the forward pass. Grey pulses are the error travelling back, and the wires flash red when the weights update. Each weight changes in proportion to how much it contributed. Every lap the loss bar gets shorter.',act:2}, 'neural-network':{say:'Stack neurons in layers and the cut can bend. Watch one learn to draw a ring around the black points.', tips:'<b>Try this.</b> The shading is what the network currently believes everywhere on the plane. The chart tracks error (red) falling while accuracy (black) climbs. Set hidden neurons to 2 and it plateaus around 84%. Give it 8 and it solves the ring.',act:2,cap:'Layers bend the cut into a ring'}, 'dropout':{act:2,tag:'Merged'},
 'cnn':{tips:'<b>Try this.</b> Watch the red window slide and fill the output map one cell at a time. Switch from vertical to horizontal edges and the map changes. Tap any cell to freeze on that window. A real CNN learns its own 3\u00D73 numbers and stacks many layers: edges, then shapes, then whole objects.',act:3,cap:'A window finds edges'},
 'bpe':{act:4,name:'Tokens (BPE)'}, 'embeddings':{act:4,tag:'New'}, 'rnn':{tips:'<b>Watch the red dot inside each cell.</b> Its size is how much of \u201Cdog\u201D is left in the memory. It shrinks with every word that overwrites it, and by \u201Cit\u201D very little remains. That is why plain RNNs struggle with long sentences. Tap a cell to jump there, and drag the carry-over up to slow the fading.',act:4}, 'lstm':{tips:'<b>Compare the two lines.</b> The dashed grey line is a plain RNN fading away. The solid line is the LSTM keeping \u201Cdog\u201D on its memory lane. Pull the forget gate down and the solid line collapses. Push it to 1 and the memory holds. The three tiny bars under each cell are the forget, input and output gates, left to right.',act:4}, 'softmax':{act:4},
 'transformer':{act:4,tag:'Merged',name:'Attention and the Transformer',cap:'Every word looks at every word'},
 'llm':{tips:'<b>Watch it write.</b> The bars are the model\u2019s odds for the next word. It draws one, adds it to the sentence and re-scores. Lower the temperature and the top word nearly always wins. Raise it and unlikely words get a turn. The Decoding chapter next shows other ways to choose. A model like Qwen3 1.7B has about 1.7 billion weights, and nearly all of its learned numbers are weights.',act:5}, 'decoding':{act:5,tag:'Merged'}, 'rlhf':{act:5},
 'gan':{tips:'<b>Watch the curves.</b> The solid black curve is the real data, the grey curve is what the forger makes, and the S-shaped line is the judge\u2019s score for each value. Falling dots are fresh samples. The forger starts far away, chases the real numbers, and the lower chart shows its average closing in on 4.',act:6}, 'diffusion':{act:6},
 'a-star':{act:7}, 'mcts':{tips:'<b>Watch one lap.</b> Pick a path down the tree, play the rest of the game at random, then walk the result back up. Nodes grow with visits: solid black when they win often, grey when they lose, red in between. Soon most laps go through the best move. Press \u201CPlay out 50\u201D to skip ahead.',act:7}, 'agent-loop':{act:7,tag:'New'}};
/* [KB:JS build-chapters] Merge scene + overrides + notes into NN.chapters */
NN.chapters=Object.keys(O).map((id,i)=>{ const d=all[id]; if(!d) throw new Error('missing chapter '+id); const o=O[id];
  const c=Object.assign({},d,o,{n:i+1});
  if(!c.say&&c.line) c.say=c.line.charAt(0).toUpperCase()+c.line.slice(1)+'.';
  else if(c.line&&d===all[id]&&NN.algos.indexOf(d)>=0) c.say=c.line.charAt(0).toUpperCase()+c.line.slice(1)+'.'+(d.say?' '+d.say:'');
  c.cap=o.cap||c.cap||c.line; c.notes=(NN.CONTENT||{})[id]; return c; });
})();
