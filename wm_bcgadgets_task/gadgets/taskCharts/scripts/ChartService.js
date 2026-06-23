// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var ChartService = Classes.extend({
	
	chartsData  : new Object,
	
	loadChartsdata : function(){
		
	},
	
	getChartData:function(){
		
	},
	
	generatePieData : function(chartData,isGroupBy,isExpanded) {
		var colorIndex=0;
		var pieData = new Array();
		var nodataText = MessageConstants.NO_DATA_AVAILABLE;
		
		 if(isGroupBy){
			 nodataText = "Data insufficient.";
		 }else{
			  if(chartData instanceof Array){
				  for(var i=0;i<chartData.length;i++){
					  pieData.push({
									key : chartData[i].xAxisValue =="null" || chartData[i].xAxisValue =="" ? "undefined" :chartData[i].xAxisValue,
									y 	: chartData[i].yAxisValue =="null" || chartData[i].yAxisValue =="" ? "0" :chartData[i].yAxisValue
								});
				  }
			  }else if(chartData instanceof Object){
				  pieData.push({
						key : chartData.xAxisValue =="null" || chartData.xAxisValue =="" ? "undefined" :chartData.xAxisValue,
						y :   chartData.yAxisValue =="null" || chartData.yAxisValue =="" ? "0" :chartData.yAxisValue
					});
			  }
		 }
		 
		 return pieData;
	},
	
	generateGroupByData : function(chartData,type,widgetConfig){
		 var customColors = [ "#F7464A", "#46BFBD", "#FDB45C", "#949FB1", "#4D5360", "#6E9815", "#7BCbCB", "#A679IE", "#7E87D7","#469664"];
		 var grouped= {};
		 var keys=[];
		 var groupByChartData = [];
		 var colorIndex=0;
		 var bubbleXaxisKey = new Array();
		 
		 var yMax=0;
		 
		 if(widgetConfig.params.isGroupBy){
				  for(var i=0;i<chartData.length;i++){
				    var instance = chartData[i];
				    
				    if(keys.indexOf(instance.taskTypeName) >-1){
				    	var yValue = instance.yAxisValue =="null"  || instance.yAxisValue =="" ? "0" :instance.yAxisValue;
			    		if(parseInt(yMax) <parseInt(yValue)){
			    			yMax = yValue;
			    		}
				    	
				    	if(type.toUpperCase() == CHART_CONSTANTS.TREE_CHART){
				    		grouped[instance.taskTypeName].push({
						        key: instance.xAxisValue =="null" || instance.xAxisValue =="" ? "undefined" :instance.xAxisValue,
						        count: yValue,
						        taskTypeID : instance.taskTypeID
						      });
				    	}else if(type.toUpperCase() == CHART_CONSTANTS.BAR_CHART){
					    	grouped[instance.taskTypeName].push({
						        x: instance.xAxisValue =="null" || instance.xAxisValue =="" ? "undefined" :instance.xAxisValue,
						        y: yValue,
						        taskTypeID : instance.taskTypeID
						      });
				    	}else if(type.toUpperCase() == CHART_CONSTANTS.BUBBLE_CHART){
				    		 var xValue = instance.xAxisValue =="null" || instance.xAxisValue =="" ? "undefined" :instance.xAxisValue;
				    		 if(!(bubbleXaxisKey.indexOf(xValue) > -1)){
				    			 bubbleXaxisKey.push(xValue);
				    		 }
				    		grouped[instance.taskTypeName].push({
						        x: (bubbleXaxisKey.indexOf(xValue)+1),
						        y: yValue,
						        size:yValue,
						        taskTypeID : instance.taskTypeID
						      });
				    	}
				    }else{
				    	keys.push(instance.taskTypeName);
				    	grouped[instance.taskTypeName] =[];
				    	var yValue = instance.yAxisValue =="null" || instance.yAxisValue =="" ? "0" :instance.yAxisValue;
			    		
			    		if(parseInt(yMax) <parseInt(yValue)){
			    			yMax= yValue;
			    		}
			    		
				    	if(type.toUpperCase() == CHART_CONSTANTS.TREE_CHART){
				    		grouped[instance.taskTypeName].push({
						        key:instance.xAxisValue =="null" || instance.xAxisValue =="" ? "undefined" :instance.xAxisValue,
						        count:yValue,
						        taskTypeID : instance.taskTypeID
						      });
				    	}else if(type.toUpperCase() == CHART_CONSTANTS.BAR_CHART){
				    		
				    		grouped[instance.taskTypeName].push({
						        x:instance.xAxisValue =="null" || instance.xAxisValue =="" ? "undefined" :instance.xAxisValue,
						        y:yValue,
						        taskTypeID : instance.taskTypeID
						      });
				    	}else if(type.toUpperCase() == CHART_CONSTANTS.BUBBLE_CHART){
				    		var xValue = instance.xAxisValue =="null" || instance.xAxisValue =="" ? "undefined" :instance.xAxisValue;
				    		 if(!(bubbleXaxisKey.indexOf(xValue) > -1)){
				    			 bubbleXaxisKey.push(xValue);
				    		 }
				    		grouped[instance.taskTypeName].push({
						        x:(bubbleXaxisKey.indexOf(xValue)+1),
						        y:yValue,
						        size:yValue,
						        taskTypeID : instance.taskTypeID
						      });
				    	}
				    	
				    }
				  }
				  for(var k=0;k<keys.length;k++){
					  if(colorIndex >= customColors.length){
						  colorIndex=0;
					  }
					  if(type.toUpperCase()== CHART_CONSTANTS.TREE_CHART){
						  groupByChartData.push({
							  key:keys[k],
						  	  _values:grouped[keys[k]]
						  });
					  }else{
						  groupByChartData.push({
							  key:keys[k],
							  color:customColors[colorIndex++],
						  	  values:grouped[keys[k]]
						  });
					  }
					  
				  }
		  }else{
			  var dataJsonArr = [] ;
			  if(chartData instanceof Array){
				  for(var i=0;i<chartData.length;i++){
					  if(colorIndex >= customColors.length){
						  colorIndex =0;
					  }
					  var yValue = chartData[i].yAxisValue =="null" || chartData[i].yAxisValue =="" ? "0" :chartData[i].yAxisValue;
					  if(parseInt(yMax) <parseInt(yValue)){
						  yMax = yValue;
					  }
					  if(type.toUpperCase() == CHART_CONSTANTS.TREE_CHART){
						  dataJsonArr.push({
								key : chartData[i].xAxisValue =="null" || chartData[i].xAxisValue =="" ? "undefined" :chartData[i].xAxisValue,
								count : yValue
							});
					  }else if(type.toUpperCase()== CHART_CONSTANTS.BAR_CHART){
						  
						  dataJsonArr.push({
								x : chartData[i].xAxisValue =="null" || chartData[i].xAxisValue =="" ? "undefined" :chartData[i].xAxisValue,
								y : yValue,
								color:customColors[colorIndex++]
							});
					  }else if (type.toUpperCase() == CHART_CONSTANTS.BUBBLE_CHART){
						  dataJsonArr.push({
								x : chartData[i].xAxisValue =="null" || chartData[i].xAxisValue =="" ? "undefined" :chartData[i].xAxisValue,
								y : yValue,
								size:yValue
							});
					  }
						  
				  }
			  }else if(chartData instanceof Object){
				  var yValue = chartData.yAxisValue =="null" || chartData.yAxisValue =="" ? "0" :chartData.yAxisValue;
				  if(parseInt(yMax) <parseInt(yValue)){
					  yMax = yValue;
				  }
				  
				  if(type.toUpperCase()== CHART_CONSTANTS.TREE_CHART){
					  dataJsonArr.push({
							key : chartData.xAxisValue =="null" || chartData.xAxisValue =="" ? "undefined" :chartData.xAxisValue,
							count : yValue
						});
				  }else if(type.toUpperCase() == CHART_CONSTANTS.BAR_CHART){
					 
					  dataJsonArr.push({
							x : chartData.xAxisValue =="null" || chartData.xAxisValue =="" ? "undefined" :chartData.xAxisValue,
							y : yValue
						});
				  }else if(type.toUpperCase() == CHART_CONSTANTS.BUBBLE_CHART){
					  dataJsonArr.push({
							x : chartData.xAxisValue =="null" || chartData.xAxisValue =="" ? "undefined" :chartData.xAxisValue,
							y : yValue,
							size:yValue
						});
				  }
				  
			  }
			  
			  if(type.toUpperCase()== CHART_CONSTANTS.TREE_CHART){
				  groupByChartData.push({
					  key:widgetConfig.params.taskParam,
				  	  _values:dataJsonArr
				  });
			  }else{
				  groupByChartData.push({
					  key:widgetConfig.params.taskParam,
					  color:customColors[0],
				  	  values:dataJsonArr
				  });
			  }
			
		  }
		  if(type.toUpperCase()== CHART_CONSTANTS.BUBBLE_CHART){
			  groupByChartData.push({
				  bubbleKey:bubbleXaxisKey
			  });
		  }
		 groupByChartData.yMax = yMax;
		 return groupByChartData;
	}

	
});

/**
 * Chart Service Provider
 */
(function(){
	var ChartServiceProvider  = Classes.extend({
		instance : new ChartService(),
		$get:[function(){
			return this.instance;
		}]
	});
	
	taskCharts_0EC66CED_FFD7_1033_8C32_1_module.provider('BC-ChartService',ChartServiceProvider);
}());



