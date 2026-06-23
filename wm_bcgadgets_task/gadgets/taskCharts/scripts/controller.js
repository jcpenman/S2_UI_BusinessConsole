// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskCharts
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskCharts_0EC66CED_FFD7_1033_8C32_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,log,config,chartService, RootService, LocalizationService,UtilService,SharedService,GadgetService) {
	       try{
					/*
					* Initialize the BaseController with the $scope, eventBus and restClient object 
					*/
					this._super($scope,eventBus,restClient);
					this.$scope.config = config;
					this.$scope.restClient = restClient;
					this.$scope.eventBus = eventBus;
					
					$scope.savedSearchName="";
					$scope.chartTypeValue="Bar chart";
					$scope.savedSearchValue="All My Tasks";
					$scope.savedSearchRootName="Standard Task Inbox";
					$scope.parameterTypeValue="Status";
					$scope.chartHeaderText = $scope.savedSearchValue;
					$scope.savedSearchResult = [];
					$scope.utilService = UtilService;
					$scope.sharedService = SharedService;
					$scope.gadgetService = GadgetService;
					
					$scope.popovershowmore = false;
					
					$scope.chartTasks = [];
					$scope.chartHeaderTextFull = $scope.chartHeaderText;
					$scope.hideTreePanel = $scope.config.params.chartType.toUpperCase() == 'TREECHART'?false:true;
					$scope.isUserSearch = true;
				  
					$scope.taskParam = [{value:"acceptedByList",text:"Accepted By"},{value:"assignedToList",text:"Assigned To"},{value:"createdBy",text:"Created By"},{value:"priority",text:"Priority"},{value:"status",text:"Status"} ,{value:"processModelID",text:"Process ID"}];
					$scope.rootService = RootService;
					$scope.chartService = chartService;
					
					this.$scope.$on("localizeResourcesUpdated", function(event,object){
		    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
		    		});
		    		
		    		if(LocalizationService.dictionary){
		    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
		    		}
					
					if(!config.params || !config.params.chartType){
						config.params={}
						config.params.chartType = CHART_CONSTANTS.BAR_CHART;
					}
					if(config.params && config.params.selectedSavedSearch){
						$scope.setChartText(config);
					}
					
					if(!config.params.savedSearchAlias || config.params.savedSearchAlias == ""){
						config.params.savedSearchAlias = "saved.search.all.my.tasks";
					}
					
					if(!config.params.taskParam ){
						config.params.taskParam = "status";
					}
					if(config.params.maxLegends){
						config.params.maxLegends = parseInt (config.params.maxLegends);
					}
					
					if(config.params.chartType.toUpperCase() == CHART_CONSTANTS.PIE_CHART || config.params.chartType.toUpperCase() == CHART_CONSTANTS.DONUT_CHART){
						config.params.isGroupBy = false;
					}else if(config.params.chartType.toUpperCase() == CHART_CONSTANTS.BUBBLE_CHART || config.params.chartType.toUpperCase() == CHART_CONSTANTS.TREE_CHART){
						config.params.isGroupBy = true;
					}else if(config.params.chartType.toUpperCase() == CHART_CONSTANTS.BAR_CHART && (config.params.isGroupBy == true || config.params.isGroupBy == "true")){
						config.params.isGroupBy = true;
					}else {
						config.params.isGroupBy = false;
					}
					$scope.chartType = config.params.chartType;
					
					$scope.chartDatum = "";
					if($scope.chartHeaderTextFull && $scope.chartHeaderTextFull.length >45){
						$scope.chartHeaderText = $scope.chartHeaderTextFull.substr(0,45)+ " . . . ";
					}else{
						$scope.chartHeaderText = $scope.chartHeaderTextFull;
					}
					$scope.yMax=0;
					
					
					//_this.$scope.showChartLoader();
			   		if(!config.params.selectedSavedSearch){
			   			
			   			this.$scope.getSavedSearchDBIdWidget();
			   			this.$scope.getSavedSearchList();
			   		}else{
			   			config.params.selecteddbID = config.params.selectedSavedSearch.dbID;
			   			if(config.params.selectedSavedSearch.rootName =="Standard Task Inbox"){
			   				this.$scope.isUserSearch = true;
			   			}else{
			   				this.$scope.isUserSearch = false;
			   			}
			   			this.$scope.loadTaskChartWidget()
			   		}
				  /* Initialize scope functions here, if required.
				  */
				  //this.$scope.restInvocation();
				
				  this.$scope.instance = "taskCharts_0EC66CED_FFD7_1033_8C32_1_Controller";
	              
	        }catch(exception){
	        	console.error("Gadget Exception in init block of taskCharts_0EC66CED_FFD7_1033_8C32_1_Controller: "+exception);
	        }
	              
       },
       
       defineListeners:function(){
              this._super();
  	   		this.eventBus.addEventListener(EventConstants.UPDATE_CHART_DEFAULT_SAVED_SEARCH,this._handleEvents.bind(this));
       },
       
       destroy : function(event) {
    	   this.eventBus.removeEventListener(EventConstants.UPDATE_CHART_DEFAULT_SAVED_SEARCH,this._handleEvents.bind(this));
       },
       
       _handleEvents:function(eventType,payload,context){
              switch(eventType){
              case EventConstants.UPDATE_CHART_DEFAULT_SAVED_SEARCH:
            	//update default selected saved search
            	  if(this.$scope.config.params.selecteddbID && this.$scope.config.savedSearchList){
            		  for(var i=0;i<this.$scope.config.savedSearchList.length;i++){
                		  if(this.$scope.config.savedSearchList[i]["dbID"] == this.$scope.config.params.selecteddbID){
                			  this.$scope.config.params.selectedSavedSearch = this.$scope.config.savedSearchList[i];
                		  }
                	  }
            		  this.$scope.setChartText(this.$scope.config);
            	  }
            	  break;
              }
       },
       
       defineScope : function() {
    	   var _this = this;
	       try{
		    	   
		    	this.$scope.getSavedSearchDBIdWidget = function(){
		   			if(_this.$scope.savedSearchName == null || _this.$scope.savedSearchName==""){
		   				_this.restClient.invoke(REST_URLS.GET_SAVED_SEARCH_DBID,function(response,status, headers, config,$scope,widgetConfig){
		   					//response = response.toString();
		   					_this.$scope.savedSearchName=response.message;
		   					
		   					widgetConfig.params.selecteddbID = response.message;
//		   					_this.$scope.config.params.selectedSavedSearch = {"dbID":response.message};
		   					_this.$scope.loadTaskChartWidget();
		   					_this.eventBus.fireEvent(EventConstants.UPDATE_CHART_DEFAULT_SAVED_SEARCH);
		   					//_this.$scope.hideChartLoader();
		   				},function(response,status, headers, config,$scope){
		   					_this.eventBus.fireEvent(NotificationConstants.FAILURE,"Unable to invoke REST call to "+ REST_URLS.GET_SAVED_SEARCH_DBID.url);
		   					_this.$scope.hideChartLoader();
		   				},"","",_this.$scope,_this.$scope.config.params.savedSearchAlias,_this.$scope.config);
		   			}else{
		   				_this.$scope.hideChartLoader();
		   			}
		   		};
		   		
		   		this.$scope.getChartParameters = function(){
		   			var chartParameters = [{"name":"userSearch","value":_this.$scope.isUserSearch},{"name":"groupByTaskType","value":_this.$scope.config.params.isGroupBy},{"name":"groupByField","value":_this.$scope.config.params.taskParam}];
		   			return chartParameters;
		   		}
		   		
		   		this.$scope.getSavedSearchList = function(isLoadSettings){
		   			var _isLoadSettings = isLoadSettings;
		   			_this.restClient.invoke(REST_URLS.GET_ALL_SAVED_SEARCHES,function(response,status,headers,config,$scope, widgetConfig){
		   				if(response && response.savedSearches){
		   					
		   					_this.$scope.savedSearchResult = response.savedSearches;
		   					var newSavedSearchName = response.savedSearches; 
		   					
		   					var privateSavedSearchList = [];
		   					var publicSavedSearchList = [];
		   					
		   						var savedSearchNames =[];
		   						
		   						newSavedSearchName.sort(function(a,b){
		   							if(a.name != undefined && b.name !=undefined){
		   								if(a.name.toLowerCase() < b.name.toLowerCase()){
		   									return -1;
		   								}else if(a.name.toLowerCase() > b.name.toLowerCase()){
		   									return 1;
		   								}else{
		   									return 0;
		   								}
		   							}
		   						});
		   						
		   						widgetConfig.savedSearchList = newSavedSearchName;
		   						
		   						for(var i=0;i<newSavedSearchName.length;i++){
		   							if(newSavedSearchName[i].isGlobal =="true"){
		   								newSavedSearchName[i].publicOrPrivate = "Public Saved Searches";
		   							}else if(newSavedSearchName[i].isGlobal =="false"){
		   								newSavedSearchName[i].publicOrPrivate = "Private Saved Searches";
		   							}
		   						}
		   						widgetConfig.privateSavedSearchList = privateSavedSearchList;
		   						widgetConfig.publicSavedSearchList = publicSavedSearchList;
		   						if(_isLoadSettings == true){
		   							_this.eventBus.fireEvent(EventConstants.LAUNCH_TASK_CHART_SETTINGS);
		   						}
		   						_this.eventBus.fireEvent(EventConstants.UPDATE_CHART_DEFAULT_SAVED_SEARCH);
		   						
		   				 }
		   			},function(response,status,headers,config,$scope, widgetConfig){
		   				_this.eventBus.fireEvent(NotificationConstants.FAILURE,"Unable to invoke REST call to " + REST_URLS.GET_ALL_SAVED_SEARCHES.url);
		   			},"","",_this.$scope,"",_this.$scope.config);
		   		};
		   		
		   		this.$scope.loadTaskChartWidget = function(){
		   			_this.restClient.invoke(REST_URLS.TASK_CHARTS_GET,function(response,status, headers, config,$scope,widgetConfig){
		   				if(response == null)
		   					var chartData = undefined;
		   				else
		   					var chartData =response.chartData;
		   				
		   				var isExpanded =false;
		   				var chart;
		   				
		   				/*if(chartData.constructor !== Array){
		   					chartData = new Array();
		   					chartData[0]=response.chartData;
		   				}*/
		   				
		   				if(chartData ==null || typeof chartData == undefined){
		   					chartData = new Array();
		   				}else if(!(chartData instanceof Array)){
		   					var temp = new Array();
		   					temp.push(chartData);
		   					chartData = temp;
		   					temp=undefined; // Releasing memory
		   				}
	
		   				
		   				if (_this.$scope.chartType.toUpperCase() == CHART_CONSTANTS.PIE_CHART || _this.$scope.chartType.toUpperCase() == CHART_CONSTANTS.DONUT_CHART) {
		   					 _this.$scope.chartDatum = _this.$scope.chartService.generatePieData(chartData,false,isExpanded);
		   				}else{
		   					_this.$scope.chartDatum = _this.$scope.chartService.generateGroupByData(chartData,_this.$scope.chartType,widgetConfig);
		   				}
		   				
		   				
		   			},function(response,status, headers, config,$scope){
		   				_this.eventBus.fireEvent(NotificationConstants.FAILURE,"Unable to invoke REST call to "+REST_URLS.TASK_CHARTS_GET.url);
		   				//_this.$scope.hideChartLoader();
		   			},_this.$scope.getChartParameters(),"",_this.$scope,_this.$scope.config.params.selecteddbID,_this.$scope.config);
		   		};
		   		
		   		this.$scope.getLogLevel=function(){
		   				return "INFO";
		   		}
	            
		   		/**
		   		 * Sets the chart header and footer display texts
		   		 * @param config
		   		 */
		   		this.$scope.setChartText = function(config){
		   			var selectedParam = _this.$scope.taskParam.filter(function(e){ if(e.value == config.params.taskParam) return e; })
					_this.$scope.chartHeaderText = config.params.selectedSavedSearch.name;
					_this.$scope.chartHeaderTextFull = _this.$scope.chartHeaderText;
					_this.$scope.chartFooterText = selectedParam[0].text;
					_this.$scope.savedSearchRootName = "";
		   		}
		   		
	       }catch(exception){
	             console.error("Gadget Exception in defineScope block of taskCharts_0EC66CED_FFD7_1033_8C32_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskCharts_0EC66CED_FFD7_1033_8C32_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','BC-ChartService', 'RootService', 'LocalizationService','UtilService','SharedService','GadgetService'];

