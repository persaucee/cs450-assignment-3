import * as d3 from "d3";
import { Component } from "react";
import "./App.css";

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {wordFrequency:[]};
  }
  componentDidMount() {
    this.renderChart();
  }

  componentDidUpdate() {
    this.renderChart();
  }

  getWordFrequency = (text) => {
    const stopWords = new Set(["the", "and", "a", "an", "in", "on", "at", "for", "with", "about", "as", "by", "to", "of", "from", "that", "which", "who", "whom", "this", "these", "those", "it", "its", "they", "their", "them", "we", "our", "ours", "you", "your", "yours", "he", "him", "his", "she", "her", "hers", "it", "its", "we", "us", "our", "ours", "they", "them", "theirs", "I", "me", "my", "myself", "you", "your", "yourself", "yourselves", "was", "were", "is", "am", "are", "be", "been", "being", "have", "has", "had", "having", "do", "does", "did", "doing", "a", "an", "the", "as", "if", "each", "how", "which", "who", "whom", "what", "this", "these", "those", "that", "with", "without", "through", "over", "under", "above", "below", "between", "among", "during", "before", "after", "until", "while", "of", "for", "on", "off", "out", "in", "into", "by", "about", "against", "with", "amongst", "throughout", "despite", "towards", "upon", "isn't", "aren't", "wasn't", "weren't", "haven't", "hasn't", "hadn't", "doesn't", "didn't", "don't", "doesn't", "didn't", "won't", "wouldn't", "can't", "couldn't", "shouldn't", "mustn't", "needn't", "daren't", "hasn't", "haven't", "hadn't"]);
    const words = text.toLowerCase().replace(/[./#,!$%^&*;:{}=_`~()]/g, "").replace(/\s{2,}/g, " ").split(" ");
    const filteredWords = words.filter(word => !stopWords.has(word));
    return Object.entries(filteredWords.reduce((freq, word) => {
      freq[word] = (freq[word] || 0) + 1;
      return freq;
    }, {}));
  }


  renderChart() {
    const data = this.state.wordFrequency.sort((a,b)=>b[1]-a[1]).slice(0,5)
    console.log(data)
    // your code here (added below)

    const svg = d3.select(".svg_parent");
    if (svg.empty()) return;
    const node = svg.node();
   


    const measured = node ? node.getBoundingClientRect().width : 1000;
    const width = Math.max(0, Math.floor(measured));
    const height = 320;
    const margin = { top: 20, right: 30, bottom: 20, left: 30 };


    svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .style("width", "100%")
      .style("height", `${height}px`);


    if (!data || data.length === 0) {
      svg.selectAll("text.word").remove();
      return;
    }

    const counts = data.map(d => d[1]);
    const [minFreq, maxFreq] = d3.extent(counts);

    const fontScale = (minFreq === maxFreq)
      ? d3.scaleLinear().domain([minFreq - 1, maxFreq + 1]).range([36, 48]).clamp(true)
      : d3.scaleLinear().domain([minFreq, maxFreq]).range([24, 72]).clamp(true);

    const xScale = d3.scaleLinear()
      .domain([0, Math.max(data.length - 1, 1)])
        .range([margin.left, width - margin.right]);

    const yScale = d3.scaleLinear()
       .domain([minFreq, maxFreq])
      .range([height - margin.bottom, margin.top]);



      
    function estimateHalf(word, fontPx) {
      return 0.6 * fontPx * word.length * 0.5; 
    }
    function xPos(d, i) {
      const fs = fontScale(d[1]);

      const half = estimateHalf(d[0], fs);
      const raw = xScale(i);
      return Math.max(margin.left + half, Math.min(width - margin.right - half, raw));
    }
    function yPos(d) {

      const fs = fontScale(d[1]);
      const ascent = 0.8 * fs;

      const descent = 0.25 * fs;
      const raw = yScale(d[1]);
      return Math.max(margin.top + ascent, Math.min(height - margin.bottom - descent, raw));
    }

    const t = svg.transition().duration(1500);

    svg.selectAll("text.word")
      .data(data, d => d[0])
      .join(
        enter => enter.append("text")
          .attr("class", "word")
          .attr("text-anchor", "middle")
          .attr("x", (d, i) => xPos(d, i))
          .attr("y", d => yPos(d))
          .style("opacity", 0)
          .style("font-size", "2px")
          .text(d => d[0])
          .call(enter => enter.transition().duration(1500)
            .style("opacity", 1)
            .style("font-size", d => `${fontScale(d[1])}px`)
          ),

           update => update.call(up => up.transition(t)
          .attr("x", (d, i) => xPos(d, i))
          .attr("y", d => yPos(d))
          .style("font-size", d => `${fontScale(d[1])}px`)
        ),



        exit => exit.call(ex => ex.transition().duration(300)
          .style("opacity", 0)
          .remove()
        )
      );
  }


  render() {
    return (
      <div className="parent">
        <div className="child1" style={{width: 1000 }}>
        <textarea type="text" id="input_field" style={{ height: 150, width: 1000 }}/>
          <button type="submit" value="Generate Matrix" style={{ marginTop: 10, height: 40, width: 1000 }} onClick={() => {
                var input_data = document.getElementById("input_field").value
                this.setState({wordFrequency:this.getWordFrequency(input_data)})
              }}
            > Generate WordCloud</button>
        </div>
        <div className="child2" style={{width: 1000, margin: "0 auto"}}><svg className="svg_parent"></svg></div>
      </div>
    );
  }
}

export default App;
