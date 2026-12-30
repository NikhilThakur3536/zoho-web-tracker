import React, { Component } from 'react';
import AUX from '../../../hoc/Aux_';
import C3Chart from 'react-c3js';
import 'c3/c3.css';

const colors = {
  pattern: ['#4ac18e', '#6d60b0', '#5468da', '#FFC436', '#CE5A67'],
};

const data = {
  type: 'donut',
  columns: [
    ['Brown Jacket', 4],
    ['IPhone 14', 11],
    ['Vintage Antique', 5],
    ['Jeans', 9],
    ['Checkered shirt', 7],
  ],

  //  onclick: function (d, i) { console.log("onclick", d, i); },
  //  onmouseover: function (d, i) { console.log("onmouseover", d, i); },
  //  onmouseout: function (d, i) { console.log("onmouseout", d, i); }
};

class DonutChart extends Component {
  render() {
    return (
      <AUX>
        <C3Chart data={data} color={colors} />
      </AUX>
    );
  }
}

export default DonutChart;
