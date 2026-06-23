// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

taskCharts_0EC66CED_FFD7_1033_8C32_1_module.directive('chartgadget',['PermissionService','RestServiceProvider','EventBus','UtilService','$timeout','$compile',function(PermissionService,RestClient,EventBus,UtilService,$timeout,$compile) {
 return {
	restrict : 'E, A, C',
	scope: {
        chartData: "=",
        chartType: "=",
        eventBus:"=",
        config:"=",
        chartTasks:"=",
        gadgetService:"=",
        popovershowmore:"=",
    },

	link : function(scope, element, attrs, controller) {

		var customColors = [ "#F7464A", "#46BFBD", "#FDB45C", "#949FB1", "#4D5360", "#6E9815", "#7BCbCB", "#A679IE", "#7E87D7","#469664"];
		
		var popoverElementCache;
		var localElement = element;
		var localScope = scope;
		var restClient = RestClient;
		var eventBus = EventBus;
		var utilService = UtilService;
		var timeout = $timeout;
		var compile = $compile;
		
		scope.chartData = scope.chartDatum;
		scope.popovershowmore = false;
		scope.searchQueryCache = {};
		
		var DEFAULT_SEARCH_QUERY = {
				"pageSize":10,"pageNum":1,"pageCountReq":"true","searchInbox":true,"showNonActiveTasks":true,
				"searchTerms": [{"termName": "taskID","operator": "=","termValue": ""}
				               ],
		};
		
		var yMax=0;
		
		var chartElement = element;
		
		var nodataText ="";
		
		var selfScope = scope;
		
		var toggleTooltipStatus = function(chart){
			if(jQuery(window).width()<768){
				chart.tooltip._enabled(false);
			}else{
				chart.tooltip._enabled(true);
			}
		};
		
		
		scope.$watch('chartData', function (newVals,oldVals) {
            if (newVals) {
                 if(scope.chartType.toUpperCase() === CHART_CONSTANTS.PIE_CHART){
                	 scope.renderPieChart(scope.chartData,false,false);
                 }else if(scope.chartType.toUpperCase() === CHART_CONSTANTS.DONUT_CHART){
                	 scope.renderPieChart(scope.chartData,true,false);
                 }else if(scope.chartType.toUpperCase() == CHART_CONSTANTS.BAR_CHART){
                	 scope.renderBarChart(scope.chartData,false);
                 }else if (scope.chartType.toUpperCase() == CHART_CONSTANTS.BUBBLE_CHART){
                	 scope.renderBubbleChart(scope.chartData,false);
                 }else if(scope.chartType.toUpperCase() == CHART_CONSTANTS.TREE_CHART){
                	 scope.renderTreeChart(scope.chartData,false);
                 }
            }
        }, true);
		
		 d3.scale.chartColors = function() {
		        return d3.scale.ordinal().range(customColors);
		 };
		 
		 var updateLabelLength = function(){
			
			d3.selectAll("svg .nv-x text").each(function(e){
				if(e){
					var t= this.innerHTML;
					if(t && t.length > 15){
						t = t.slice(0,12).concat("...");
						this.innerHTML =t;
					}
				}
			});
		 };	
		 
		 scope.renderPieChart = function(pieData,isDonut,isExpanded){
			 nv.addGraph(function() {
				var chart; 
				
				chart = nv.models.pieChart()
							.x(function(d) {return d.key})
							.y(function(d) {return d.y})
							.noData(nodataText)
							.color(d3.scale.chartColors().range());

				if(isDonut){
					chart.donut(true);
					chart.donutLabelsOutside(true);
				}
				
				if(pieData.length > parseInt(localScope.config.params.maxLegends)){
					chart.showLegend(false);
				}else{
					chart.showLegend(true);
				}
				
				chart.pie.dispatch.on('elementClick', function(e){
					if(popoverElementCache && popoverElementCache.popover){
						popoverElementCache.popover('destroy');
					}
					launchPopover(e,CHART_CONSTANTS.PIE_CHART);
				});
				
				if(isExpanded){
					d3.select("#taskChartExpanded")
					.datum(pieData)
					.transition()
					.duration(1200)
					.call(chart);
				}else{
					d3.select(chartElement[0])
					.datum(pieData)
					.transition()
					.duration(1200)
					.call(chart);
				}
											
				nv.utils.windowResize(function(){
					chart.update();
					toggleTooltipStatus(chart);
				});
				
				updateLabelLength();
				
				toggleTooltipStatus(chart);
				
			return chart;
		 });
			 
		 }; // Render pie chart ends
		 
		 
		 // Render Bar chart
		 scope.renderBarChart  = function(barData,isExpanded) {
				 if(barData && barData.yMax){
					 yMax = barData.yMax;
				}
				var chart;

				nv.addGraph(function() {
					chart = nv.models.multiBarChart()
							.margin({bottom : 100})
							.duration(300)
							.staggerLabels(true)
							.groupSpacing(0.5)
							.noData(MessageConstants.NO_DATA_AVAILABLE);
					
					if(utilService.isTrue(localScope.config.params.groupByTaskType)){
						if(barData.length > parseInt(localScope.config.params.maxLegends)){
							chart.showLegend(false);
						}else{
							chart.showLegend(true);
						}
					}else{
						chart.showLegend(false);
					}

					chart.multibar.hideable(true);
					
					chart.multibar.dispatch.on('elementClick', function(e){
						if(popoverElementCache && popoverElementCache.popover){
							popoverElementCache.popover('destroy');
						}
						launchPopover(e,CHART_CONSTANTS.BAR_CHART);
					});

					chart.reduceXTicks(false).rotateLabels(-45);

					chart.yAxis.tickFormat(d3.format(',d'));

					chart.showControls(false);
					chart.groupSpacing(0.5);
					chart.forceY([0,parseInt(yMax)]);

					if(isExpanded){
						d3.select('#taskChartExpanded').datum(barData).call(chart);
					}else{
						d3.select(chartElement[0]).datum(barData).call(chart);
					}

					nv.utils.windowResize(function(){
						chart.update();
						updateLabelLength();
						toggleTooltipStatus(chart);
					});
					
					updateLabelLength();
					toggleTooltipStatus(chart);

					return chart;
				});
			};
			
			// render Bubble Chart
			scope.renderBubbleChart = function(bubbleData,isExpanded){
				
				if(bubbleData && bubbleData.yMax){
					 yMax = bubbleData.yMax;
				}
				
				var bubbleTickValues = [];
				
				var localBubbleData = JSON.parse(JSON.stringify(bubbleData));
				
				jQuery.merge(bubbleTickValues, localBubbleData.pop().bubbleKey);
				
				var chart;
				
				nv.addGraph(function() {
					  chart = nv.models.scatterChart()
					                .showDistX(false)
					                .showDistY(false)
					                .noData(MessageConstants.NO_DATA_AVAILABLE);;
					  
					  chart.yAxis.tickFormat(d3.format('d'));
					 
					  chart.forceX([0]);
					  chart.forceY([0,parseInt(yMax)]);
					  
					  var x_format = function(index) {   
					        return bubbleTickValues[index-1];
					  };
					  
					  var bubbleChartLength = bubbleData.length;
					  
					  if(bubbleChartLength && bubbleData[bubbleChartLength-1].bubbleKey){
						  bubbleChartLength = bubbleChartLength -1;
					  }
					  
					  if(bubbleChartLength > parseInt(localScope.config.params.maxLegends)){
							chart.showLegend(false);
					  }else{
							chart.showLegend(true);
					  }
					  
					  chart.xAxis.tickFormat(x_format );
					  
					  if(isExpanded){
						  d3.select('#taskChartExpanded')
						  .datum(localBubbleData)
						  .transition().duration(500)
						  .call(chart);
					  }else{
						  d3.select(chartElement[0])
						  .datum(localBubbleData)
						  .transition().duration(500)
						  .call(chart);
					  }

					  nv.utils.windowResize(function(){
						  chart.update();
						  updateLabelLength();
						  toggleTooltipStatus(chart);
					  });

					  updateLabelLength();
					  toggleTooltipStatus(chart);
					  return chart;
					});
			};
			
			
			scope.renderTreeChart = function(chartData,isExpanded){
				
				var treeData = chartData;
				var treeRootData = new Array();
				treeRootData.push({
					key:jQuery("#groupByField option:selected").text(),
					values:treeData
				});
				var chart;
				
				nv.addGraph(function() {
					if(chartData && chartData.length<=0){
						 if(isExpanded){
							 var panelHeight = jQuery("#chart-container").height()/3;
								jQuery("#treeChartExpanded").empty().append("<label id='treeChartExpandedNoDataLabel' class='nvd3 nv-noData' style='padding-top:"+ panelHeight+"px;'>" + MessageConstants.NO_DATA_AVAILABLE+ "</label>");
						 }else{
							 var panelHeight = jQuery("#chart-container").height()/3;
							 var treeChartElement = jQuery(element[0]).parent().find('.treeChart');
							jQuery(treeChartElement).empty().append("<label id='treeChartNoDataLabel' class='nvd3 nv-noData' style='padding-top:"+ panelHeight+"px;'>" + MessageConstants.NO_DATA_AVAILABLE+ "</label>");
						 }
					}
					else{
					  chart = nv.models.indentedTree()
					  .tableClass('table table-striped')
					    .columns([
					      {
					        key: 'key',
					        label: 'Task Type Name',
					        showCount: true,
					        width: '75%',
					        type: 'text'
					      },
					      {
					        key: 'count',
					        label: 'Count',
					        width: '25%',
					        type: 'text'
					      }
					    ]).noData(MessageConstants.NO_DATA_AVAILABLE);

					  		
						  if(isExpanded){
							  jQuery("#treeChartExpanded").empty();
							  d3.select('#treeChartExpanded').datum(treeRootData).call(chart);
						  }else{
							  var treeChartElement = jQuery(element[0]).parent().find('.treeChart');
							  jQuery(treeChartElement).empty();
							  d3.select(treeChartElement[0]).datum(treeRootData).call(chart);
						  }
					}
					updateLabelLength();
					//toggleTooltipStatus(chart);
					  return chart;
					});

			};
			
			scope.eventBus.addEventListener(EventConstants.LAUNCH_TASK_CHART_SETTINGS,function(eventType,savedSearchName){
				var chartModal = chartElement.closest(".chart-gadget-container").find("#chartSettings");
				chartModal.modal({
		            backdrop: false,
		            keyboard: true,
		            show: false
				});
				chartModal.modal();
				//updateSavedSearchDetails(savedSearchName);
			});
			
			var getOperator = function(opValue){
				
				if(opValue == "" || opValue == "principal"){
					return "=";
				}else if(opValue == "date"){
					return "between";
				}else{
					return "=";
				}
			};
			
			var populateSearchTermsForSelectedType = function(selectedElement,chartType){
				var selectedSavedSearchDbID = localScope.config.params.selectedSavedSearch.dbID;
				var isGroupBy = localScope.config.params.isGroupBy;
				var groupByfield = localScope.config.params.taskParam;
				var groupByfieldTermValue = (chartType == CHART_CONSTANTS.PIE_CHART ? selectedElement.data.key : selectedElement.data.x);
				
				if(localScope.config.params.selectedSavedSearch && localScope.config.params.selectedSavedSearch.searchTerms){
									
					var selectedSavedSearchItem = utilService.convertObjectToArray(localScope.config.params.selectedSavedSearch);
					var selectedSavedSearchSearchTerms = utilService.convertObjectToArray(selectedSavedSearchItem[0].searchTerms);
					
					var searchTerms = [];
					for(var i=0;i<selectedSavedSearchSearchTerms.length;i++){
						var term =selectedSavedSearchSearchTerms[i];
						searchTerms.push({"termName":term.termName,"operator":getOperator(term.termType),"termValue":term.termValue});
					}
					
					var groupByFieldList = utilService.trim(groupByfieldTermValue).split(",");
					
					for(var i=0;i<groupByFieldList.length;i++){
						searchTerms.push({"termName":groupByfield,"operator":"=","termValue":groupByFieldList[i]});
					}
					if(isGroupBy){
						searchTerms.push({"termName":"taskTypeID","operator":"=","termValue":utilService.trim(selectedElement.data.taskTypeID)}); // send TaskTypeID
					}
					var query = {"pageSize":PAGE_CONSTANTS.DEFAULT_PAGE_SIZE,"pageNum":PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,"pageCountReq":"true"};
					if(selectedSavedSearchItem[0].rootName == "Standard Task Inbox"){
						query["searchInbox"]= true;
						query["showNonActiveTasks"] = true;
					}
					query["searchTerms"] = searchTerms;
					return query;
				}else{
					var searchQuery = angular.copy(DEFAULT_SEARCH_QUERY);
					searchQuery.pageSize = parseInt(PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
					
					if(utilService.isTrue(localScope.config.params.groupByTaskType) && selectedElement.data.taskTypeID){
						var term = {"termName":"taskTypeID","operator":"=","termValue": selectedElement.data.taskTypeID}
						searchQuery["searchTerms"].push(term);
					}
					var term = {"termName":localScope.config.params.taskParam,"operator":"=","termValue":utilService.trim(groupByfieldTermValue).split(",")};
					searchQuery["searchTerms"].push(term);
					
					return searchQuery;
				}
			};
			
			var getPopoverContent = function(element,chartType){
				var selectedElement = element;
				var selectedChartType = chartType;
				var popoverContent = jQuery(chartElement.closest(".chart-container").find(".content-chart").html());
				compile(popoverContent.find(".btns"))(localScope);
				compile(popoverContent.find(".popover-show-more-btn"))(localScope);
				
				popoverContent.find(".btns").on("click",function(e){
					var selectedElement = jQuery(this);
					localScope.gadgetService.launchTaskDetailsModal(selectedElement.attr("itemid"),selectedElement.attr("itemtasktypeid"));
					popoverElementCache.popover('destroy');
				});
				
				popoverContent.find(".popover-show-more-btn").on("click",function(e){
					if(localScope.searchQueryCache && localScope.searchQueryCache.pageNum){
						localScope.searchQueryCache.pageNum = localScope.searchQueryCache.pageNum +1;
						launchPopover(selectedElement,selectedChartType,localScope.searchQueryCache);
					}
				});
				
				return popoverContent;
			};
			
			var resolveGroupByFieldMultiValue = function(taskList){
				var newList = [];
				var searchTerms = localScope.searchQueryCache.searchTerms;
				
				var searchValueList = [];
				var groupByField;
				for(var i=0;i<searchTerms.length;i++){
					if(searchTerms[i].termName == "assignedToList" || searchTerms[i].termName == "acceptedByList"){
						searchValueList.push(searchTerms[i].termValue);
						groupByField = searchTerms[i].termName;
					}
				}
				
				if(searchValueList.length >0){
					for(var i=0;i<taskList.length;i++){
						var isSame = true;
						var groupByFieldList = utilService.getType(taskList[i][groupByField]) == utilService.DATATYPE_CONSTANTS.STRING ? [taskList[i][groupByField]] : taskList[i][groupByField];
						if(groupByFieldList.length == searchValueList.length){
							for(var j=0;j<searchValueList.length;j++){
								if(!(groupByFieldList.indexOf(searchValueList[j] >-1))){
									isSame = false;
								}
							}
						}else{
							isSame = false;
						}
						if(isSame)
							newList.push(taskList[i]);
					}
				}else{
					return taskList;
				}
				
				return newList;
			};
			
			var launchPopover = function(e,chartType,searchQueryCache){
				
				var searchQuery;
				var selectedChartType = chartType;
				var isRequestFromPagination = false;
				if(utilService.isDefined(searchQueryCache)){
					searchQuery = searchQueryCache;
					isRequestFromPagination = true;
				}else{
					searchQuery = populateSearchTermsForSelectedType(e,chartType);
					localScope.searchQueryCache = searchQuery;
					isRequestFromPagination = false;
				}
				if(parseInt(e.data.y) <= localScope.searchQueryCache.pageNum * localScope.searchQueryCache.pageSize){
					localScope.popovershowmore = false;
				}else{
					localScope.popovershowmore = true;
				}
				var title = (chartType == CHART_CONSTANTS.PIE_CHART ? e.data.key : e.data.x );
				var  selectedElement = e;
				
				restClient.invoke(REST_URLS.TASK_LIST_POST,function(response,status,headers){
					if(response && response.tasks){
						response.tasks = resolveGroupByFieldMultiValue(response.tasks);
						if(isRequestFromPagination == true){
							if(utilService.getType(localScope.chartTasks) == utilService.DATATYPE_CONSTANTS.ARRAY){
								localScope.chartTasks = localScope.chartTasks.concat(response.tasks);
							}else if(utilService.getType(localScope.chartTasks) == utilService.DATATYPE_CONSTANTS.OBJECT){
								localScope.chartTasks =utilService.convertObjectToArray(localScope.chartTasks);
								localScope.chartTasks = localScope.chartTasks.concat(response.tasks);
							}else{
								localScope.chartTasks = response.tasks;
							}
						}else{
							localScope.chartTasks = response.tasks;
						}
					}else if(isRequestFromPagination != true){
						localScope.chartTasks = [];
					}
					
					if(localScope.chartTasks.length < parseInt(selectedElement.data.y)){
						localScope.popovershowmore = true;
					}else{
						localScope.popovershowmore = false;
					}
					
					
					var popOverElement = ""
					if(chartType == CHART_CONSTANTS.PIE_CHART){
						popOverElement = localElement.find(".nv-pieChart");
					}else{
						popOverElement = jQuery(selectedElement.element); 
					}
					
					
					popoverElementCache = popOverElement;
					if(isRequestFromPagination){
						timeout(function(){
							popOverElement.data('bs.popover').tip().find('.popover-content').empty().append(getPopoverContent(selectedElement,selectedChartType));
						});
					}else{
						timeout(function(){
							
							jQuery(".chart-popover.popover.popover-custom").each(function(e){
								jQuery(this).remove(); // Hide any existing popovers
							});
							popOverElement.popover({
			        	        title: title,
			        	        placement: 'auto',
			        	        content: getPopoverContent(selectedElement,selectedChartType),
			        	        html: true,
			        	        container: 'body',
			        	        trigger:'click',
			        	        template:'<div id="chart-popover" class="chart-popover popover popover-custom" role="tooltip"><div class="arrow"></div><h3 class="popover-title"></h3><div class="popover-content"></div></div>',
			        	    }).popover('toggle');
						});
					}
				
					
				},function(response,status,headers){
					eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_LIST_POST.url,"source":localScope.instance});
				},"",searchQuery);
			};
			
		}
	};
} ]);
