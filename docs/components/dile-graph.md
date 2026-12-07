---
title: Graph
package: '@dile/utils'
element: '&lt;dile-graph&gt;'
status: stable
summary: Chart component based on Chart.js library. Supports line, bar, doughnut charts with customizable labels, datasets, and options.
tags: utils
---

# dile-graph

Web Component to create a custom charts based on the library [Chart.js](https://www.chartjs.org/)

## Installation

```bash
npm i @dile/utils @dile/ui @dile/iconlib
```

## Usage

Add the ChartJS library to your page, with your preferred way, por example:

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
```
> Is necessary to use Chart.js version 3 or higher. To use Chart.js version 2 you need to use the version 0.1.1 of @dile/dile-graph component.

Import the component your js module

```javascript
import '@dile/utils/components/graph/graph.js';
````
Use the component

```html
<dile-graph 
    class="example"
    charttype="line" labels='["A", "B", "C", "D", "E", "F"]'
    datasets='[{ "label": "Dataset 1", "data": [65, 59, 80, 81, 56, 55], "borderColor": "rgb(255, 99, 132)", "backgroundColor": "rgb(177, 199, 232)"},{ "label": "Dataset 2", "data": [28, 48, 40, 19, 86, 27], "borderColor": "rgb(33, 150, 232)", "backgroundColor": "rgb(55, 199, 200)"}]'>
</dile-graph>
```

### Properties

Set the graph values ​​with the following properties

| Property          | Description          | Examples                                               |
| ----------------- | -------------------- | ------------------------------------------------------ |
| chartType         | Chart type           | 'line', 'bar', 'doughnut'...                                       |
| labels            | Horizonal Labels     | ['Jan', 'Feb', 'Mar']                               |
| datasets          | Data                 | [ { "label": "Users", "data": [1, 4, 8], "backgroundColor": "rgba(255, 99, 132, 0.2)", "borderColor": "rgba(255,99,132,1)", "borderWidth": 2 } ] |
| options           | Chart.js options     | { responsive: true, plugins: { legend: { display: false } } }    |

Consult the [Chart.js](https://www.chartjs.org/) documentation for more information about datasets.

## CSS Custom Properties

It is possible to use some CSS custom properties to customize the component.

| Custom variable                   | Description           | Default |
| --------------------------------- | --------------------- | ------- |
| --dile-graph-width                | card width            | 100%    |
| --dile-graph-background-color     | card background color | white   |
| --dile-graph-border-radius        | card border radius    | 0px     |
| --dile-graph-shadow               | card box shadow       | 0 4px 8px 0 rgba(0, 0, 0, 0.2)   |
| --dile-graph-hover-shadow         | card hover box shadow | 0 8px 16px 0 rgba(0, 0, 0, 0.2) |
| --dile-graph-padding              | card padding          | 10px     |

## dile-graph demos

### Default Graph

```html:preview
<script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
<script type="module">
    import '@dile/utils/components/graph/graph.js';
</script>
<dile-graph 
    charttype="bar" 
    labels='["Jan","Feb","Mar"]'
    datasets='[ { "label": "Users", "data": [1, 4, 6], "backgroundColor": "rgba(255, 99, 132, 0.2)", "borderColor": "rgba(255,99,132,1)", "borderWidth": 2 } ]'
></dile-graph>
```

### Custom Graph

```html:preview
<style>
  .example {
      --dile-graph-width: 700px;
      --dile-graph-border-radius: 12px;
      --dile-graph-background-color: #ddf0ff;
      --dile-graph-width: 400px;
      --dile-graph-shadow: none;
      --dile-graph-hover-shadow: 0 0 10px rgba(40, 100, 200, 0.2);
  }
</style>
<dile-graph 
    class="example"
    charttype="line" labels='["A", "B", "C", "D", "E", "F"]'
    datasets='[{ "label": "Dataset 1", "data": [65, 59, 80, 81, 56, 55], "borderColor": "rgb(255, 99, 132)", "backgroundColor": "rgb(177, 199, 232)"},{ "label": "Dataset 2", "data": [28, 48, 40, 19, 86, 27], "borderColor": "rgb(33, 150, 232)", "backgroundColor": "rgb(55, 199, 200)"}]'>
</dile-graph>
```

### Doughnut Chart with Custom Options

```html:preview
<script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
<script type="module">
    import '@dile/utils/components/graph/graph.js';
    
    const graph = document.querySelector('.doughnut-example');
    graph.options = {
      cutout: "75%",
      plugins: {
        legend: { display: true, position: "right" },
        tooltip: { enabled: true }
      }
    };
</script>
<style>
  .doughnut-example {
      --dile-graph-width: 300px;
      --dile-graph-border-radius: 12px;
  }
</style>
<dile-graph 
    class="doughnut-example"
    charttype="doughnut"
    labels='["Red", "Blue", "Yellow"]'
    datasets='[{ "label": "Colors", "data": [300, 150, 50], "backgroundColor": ["rgba(255, 99, 132, 0.8)", "rgba(54, 162, 235, 0.8)", "rgba(255, 206, 86, 0.8)"] }]'
></dile-graph>
```