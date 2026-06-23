'use strict';
/**
 * TaskAnalytics
 */

var TaskAnalytics_3A740870_B710_1039_8C11_1_Controller = BaseController.extend({
	URLS : { 
 	   TASK_LIST_POST : {url: '/rest/bc/taskList', method:'POST', isArray:true, serverType:SERVER_TYPES.TE}
    },
	/**
	 * Constructor function to handle the initialization of the controller.
	 */
	init: function($scope, restClient, eventBus, log, config, UtilService, SharedService, $routeParams, $userSettings ) { 
		try {
			/*
			 * Initialize the BaseController with the $scope, eventBus and restClient object
			 */
			this._super($scope, eventBus, restClient);
			this.$scope.config = config;
	        this.$scope.restClient = restClient;
	        this.$scope.eventBus = eventBus;
	        this.$scope.sharedService = SharedService;
	        this.$scope.userSettings = $userSettings;
	        
			this.$scope.URLS = this.URLS;
			this.$scope.utilService = UtilService;
			
			this.$scope.instance = "TaskAnalytics_3A740870_B710_1039_8C11_1_Controller";
			
			// Scoped arrays for the outstanding tasks
			this.$scope.tasksOutstanding = new Array();
			this.$scope.taskList;

			// Check whether any parameters have been passed through the URL.
			// Those parameters will take precedence over what is available in the user settings
			var processModelID = $routeParams.processModelID;
			var processModelName = $routeParams.processModelName;
			var processName = $routeParams.processName;
			
			var workQID = $routeParams.workQID;
			var workQName = $routeParams.workQName;
			var workQDisplayName = $routeParams.workQDisplayName;

			
			var startDate = $routeParams.startDate;
			var endDate = $routeParams.endDate;

			if (processModelID == null || processModelName == null || processName == null) {
				processModelID = this.$scope.userSettings.get('processModelID');
				processModelName = this.$scope.userSettings.get('processModelName');
				processName = this.$scope.userSettings.get('processName');
			}
			if (processModelID != null && processModelName != null && processName != null) {
				this.$scope.selectedModel = {modelId: processModelID, modelName: processModelName, processName: processName};
			}

			if (workQID == null || workQName == null || workQDisplayName == null) {
				workQID = this.$scope.userSettings.get('workQID');
				workQName = this.$scope.userSettings.get('workQName');
				workQDisplayName = this.$scope.userSettings.get('workQDisplayName');
			}
			if (workQID != null && workQName != null && workQDisplayName != null) {
				this.$scope.selectedWorkQ = {workQId: workQID, workQName: workQName, displayName: workQDisplayName};
			}

			var range;
			var rangeButtonSelected;
			if (startDate != null && endDate != null) {
				rangeButtonSelected = 'customButton';
				startDate = moment(parseInt(startDate));
				endDate = moment(parseInt(endDate));
			}
			if (rangeButtonSelected == null) {
				rangeButtonSelected = this.$scope.userSettings.get('rangeButtonSelected');
				range = this.$scope.userSettings.get('dateTimeRange');
				if (range != null) {
					startDate = moment(range.startDate)
					endDate = moment(range.endDate);
				} else {
					rangeButtonSelected = null;
				}
			}
			if (rangeButtonSelected == null) {
				rangeButtonSelected = 'lastFourWeekButton';
				range = this.dateRangeFromId(rangeButtonSelected);
				startDate = range.startDate;
				endDate = range.endDate;
			}
			this.$scope.selectedButton = rangeButtonSelected;

			if (startDate != null && endDate != null) {
				this.$scope.startDate = startDate;
				this.$scope.endDate = endDate;
			}

			this.$scope.userSettings.set('processModelID', processModelID);
			this.$scope.userSettings.set('processModelName', processModelName);
			this.$scope.userSettings.set('processName', processName);
			
			this.$scope.userSettings.set('workQID',workQID);
			this.$scope.userSettings.set('workQName', workQName);
			this.$scope.userSettings.set('workQDisplayName', workQDisplayName);

			this.$scope.userSettings.set('rangeButtonSelected', rangeButtonSelected);
			this.$scope.userSettings.set('dateTimeRange', { startDate: startDate, endDate: endDate });
			
			if (this.$scope.userSettings.get('workQID') == 0) {
				jQuery('#data-tables-SST').hide(0);
				jQuery('#data-tables-NMSB').hide(0);
				jQuery('#data-tables').show();
			}
			if (this.$scope.userSettings.get('workQID') == 1) {
				jQuery('#data-tables').hide(0);
				jQuery('#data-tables-NMSB').hide(0);
				jQuery('#data-tables-SST').show();
			}
			if (this.$scope.userSettings.get('workQID') == 2) {
				jQuery('#data-tables-SST').hide(0);
				jQuery('#data-tables').hide(0);
				jQuery('#data-tables-NMSB').show();
			}

			// Switching between tabs no longer redirect the top window location,
			// so the route params need to be deleted when consumed to prevent them
			// taking effect when switching between tabs
			delete $routeParams.workQID;
			delete $routeParams.workQName;
			delete $routeParams.workQDisplayName;
			
			delete $routeParams.processModelID;
			delete $routeParams.processModelName;
			delete $routeParams.processName;

			delete $routeParams.startDate;
			delete $routeParams.endDate;
			
			this.$scope.getProcessModels();

			

		} catch (exception) {
			console.error("Gadget Exception in init block of TaskAnalytics_3A740870_B710_1039_8C11_1_Controller: " + exception);
		}

	},

	defineListeners: function() {
		this._super();
	},

	destroy: function(event) {},

	_handleEvents: function(eventType, payload, context) {},
	
	/**
	 * Returns an object representing the date range identified by the specified id.
	 */
	dateRangeFromId: function(id) {
		var now = moment();
		var start = moment(now);
		var end = moment(now);
		switch (id) {
		case 'todayButton':
			return { startDate: start.startOf('day'), endDate: end };
//		case 'lastOneHourButton':
//			return { startDate: start.subtract(1, 'hour'), endDate: end };
		case 'lastOneDayButton':
			return { startDate: start.subtract(1, 'days').startOf('day'), endDate: end.subtract(1, 'days').endOf('day')};
		case 'lastOneWeekButton':
			return { startDate: start.startOf('isoweek').subtract(7, 'days'), endDate: end.endOf('isoweek').subtract(7, 'days')};
		case 'lastFourWeekButton':
			return { startDate: start.subtract(28, 'days').startOf('day'), endDate: end.endOf('day')};
		}
	},

	defineScope: function() {
		try {
			var _this = this;
			
			/**
			 * Called when the user selects a new date range.
			 * The parameter is either the id of the button, if the change was triggered by one of the fixed interval buttons;
			 * or the actual range, if the change was triggered by the 'Custom' button.
			 */
			this.$scope.updateDateRange = function(buttonIdOrRange) {
				var range;
				var buttonId;
				if (typeof buttonIdOrRange === 'string') {
					range = _this.dateRangeFromId(buttonIdOrRange);
					buttonId = buttonIdOrRange;
				} else {
					range = buttonIdOrRange;
					buttonId = 'customButton';
				}

				// Update the scope and user settings
				_this.$scope.startDate = range.startDate;
				_this.$scope.endDate = range.endDate;
				_this.$scope.selectedButton = buttonId;
				_this.$scope.userSettings.set('dateTimeRange', range);
				_this.$scope.userSettings.set('rangeButtonSelected', buttonId);

				_this.$scope.raiseEvent(); //update the tables using new date info
			};
			
			/**
			 * Called when the user selects a workQ from the combo box.
			 * This changes the DataTable
			 */
			this.$scope.changeWorkQ = function() {
				_this.$scope.userSettings.set('workQID', _this.$scope.selectedWorkQ.workQId);
				_this.$scope.userSettings.set('workQName', _this.$scope.selectedWorkQ.workQName);
				_this.$scope.userSettings.set('workQDisplayName', _this.$scope.selectedWorkQ.displayName);
				// Change the table
				if (_this.$scope.userSettings.get('workQID') == 0) {
					jQuery('#data-tables-SST').hide(0);
					jQuery('#data-tables-NMSB').hide(0);
					jQuery('#data-tables').show();
				}
				if (_this.$scope.userSettings.get('workQID') == 1) {
					jQuery('#data-tables').hide(0);
					jQuery('#data-tables-NMSB').hide(0);
					jQuery('#data-tables-SST').show();
				}
				if (_this.$scope.userSettings.get('workQID') == 2) {
					jQuery('#data-tables').hide(0);
					jQuery('#data-tables-SST').hide(0);
					jQuery('#data-tables-NMSB').show();
				}
				_this.$scope.raiseEvent();
			};


			
			/**
			 * Called when the user selects a process model from the combo box.
			 */
			this.$scope.changeProcessModel = function() {
				_this.$scope.userSettings.set('processModelID', _this.$scope.selectedModel.modelId);
				_this.$scope.userSettings.set('processModelName', _this.$scope.selectedModel.modelName);
				_this.$scope.userSettings.set('processName', _this.$scope.selectedModel.processName);
				_this.$scope.raiseEvent();
			};


			/**
			 * Fires the table update event.
			 */
			this.$scope.raiseEvent = function() {
				if (_this.$scope.startDate == null || _this.$scope.endDate == null || _this.$scope.selectedModel == null
						|| _this.$scope.selectedWorkQ == null) {
					return;
				}
				
				_this.$scope.getTaskList(_this.$scope.startDate, _this.$scope.endDate, _this.$scope.selectedModel, _this.$scope.selectedWorkQ);
				
			};
			
			/**
			 * Gets all work queues.
			 */
			this.$scope.getWorkQueues = function() {
				// Build workQ select list
				var workQList = new Array();
				workQList.push({workQId: 0, workQName: "UG, RUK, EU", displayName: "UG Processing"});
				workQList.push({workQId: 1, workQName: "DST1, DST2, DST3", displayName: "Specialist Support Team"});
				workQList.push({workQId: 2, workQName: "NMSB, AHP, PG", displayName: "NMSB, AHP & PG"});
				
				var selectionFound = false;
				jQuery.each(workQList, function(i, workQ) {
					if (_this.$scope.selectedWorkQ) {
						if (workQ.workQId === _this.$scope.selectedWorkQ.workQId) {
							selectionFound = true;
						}
					}
				});


				// If no workQ selected, automatically select the first model
				if (!selectionFound) {
					var workQ = workQList[0];
					_this.$scope.selectedWorkQ = { workQId: workQ.workQId, workQName: workQ.workQName, displayName: workQ.displayName };
					_this.$scope.userSettings.set('workQID', workQ.workQId);
					_this.$scope.userSettings.set('workQName', workQ.workQName);
					_this.$scope.userSettings.set('workQDisplayName', workQ.displayName);

				}

				_this.$scope.workQList = workQList;
				_this.$scope.raiseEvent();

			};

			
			/**
			 * Gets all process models.
			 */
			this.$scope.getProcessModels = function() {
				// Build process model select list
				var models = new Array();
				models.push({modelId: 0, modelName: "Student Applications", processName: "StudentApplication"});
				models.push({modelId: 1, modelName: "Student Correspondence", processName: "Correspondence"});
				models.push({modelId: 2, modelName: "Student Enquiries", processName: "Correspondence"});
				models.push({modelId: 3, modelName: "Student Loan Application", processName: "StudentLoanApplication"});
			
				var selectionFound = false;
				jQuery.each(models, function(i, model) {
					if (_this.$scope.selectedModel) {
						if (model.modelId === _this.$scope.selectedModel.modelId) {
							selectionFound = true;
						}
					}
				});


				// If no process model selected, automatically select the first model
				if (!selectionFound) {
					var model = models[0];
					_this.$scope.selectedModel = { modelId: model.modelId, modelName: model.modelName, processName: model.processName };
					_this.$scope.userSettings.set('processModelID', model.modelId);
					_this.$scope.userSettings.set('processModelName', model.modelName);
					_this.$scope.userSettings.set('processName', model.processName);

				}

				_this.$scope.models = models;
				_this.$scope.getWorkQueues();

			};
			
			/**
			 * Display the breakdown table for a particular date
			 * Hide/fade out the other data-tables at the same time
			 */
			this.$scope.getBreakdown = function(rowDate) {
				var breakdownTableData = new Array();
				console.log("Row date = " + rowDate);
				
				// Create new merged array with all sub-array elements concatenated into it recursively
				var mergedList = _this.$scope.tasksOutstanding.flat();
				// Filter on selected date
				breakdownTableData = mergedList.filter(function(elem){return elem.createdDate === rowDate});
				
				console.log(breakdownTableData);
				jQuery('#data-tables').fadeOut(0);
				jQuery('#data-tables-SST').fadeOut(0);
				jQuery('#data-tables-NMSB').fadeOut(0);
				jQuery('#taskRangeSelector').fadeOut(0)
				jQuery('#breakdown-table').show();
				jQuery("#ta-databreakdown-table").DataTable().clear().rows.add(breakdownTableData).draw();
			};
			
			/**
			 * Hide the breakdown table
			 * Show the initial data-tables depending on work queue ID
			 */
			this.$scope.hideBreakdown = function() {
				jQuery('#breakdown-table').fadeOut(0);
				jQuery('#taskRangeSelector').show();
				if (_this.$scope.userSettings.get('workQID') == 0) {
					jQuery('#data-tables').show();
				}
				if (_this.$scope.userSettings.get('workQID') == 1) {
					jQuery('#data-tables-SST').show();
				}
				if (_this.$scope.userSettings.get('workQID') == 2) {
					jQuery('#data-tables-NMSB').show();
				}
				
			}

			/**
			 * Get the initial task list according to date, model & workQ inputs.
			 * This rest call is designed to return tasks by page size but we need all tasks returned 
			 * for the dates in order to get correct counts per workQ.
			 * 
			 * Filters task data to get data for the tables and draw them
			 */
			this.$scope.getTaskList = function(startDate, endDate, model, workQ){
				jQuery('#dataTables-spinner').show();
				var query = {
						"pageSize": 50000, // Most received in live over 4 week period
						"pageNum": 1,
						"pageCountReq": false,
						"includeBusinessData": true,
						"searchTerms":[{"termName":"taskTypeID","operator":"=","termValue":["2FAD9E78-AD6F-50D2-FA3B-628375B5C488"]},
									   {"termName":"name","operator":"=","termValue":[model.processName]},
									   {"termName":"status","operator":"in","termValue": ["active, completed"]},
									   {"termName":"taskType","operator":"<>","termValue": ["CHANGEOFCIRCUMSTANCE"]},
									   {"termName":"taskType","operator":"<>","termValue": ["COURSECHANGEWITHDRAWAL"]},
									   {"termName":"taskstatus","operator":"not like","termValue": ["In QA*"]}, // Removes QA rework tasks
									   {"termName":"sortableDateReceived","operator":">=","termValue":[startDate.format('YYYYMMDD')]},
									   {"termName":"sortableDateReceived","operator":"<=","termValue":[endDate.format('YYYYMMDD')]},
									   {"termName":"workQueue","operator":"in","termValue": [workQ.workQName]}],
						"searchInbox":false,
						"taskTypeId":"2FAD9E78-AD6F-50D2-FA3B-628375B5C488"};
				
				// Get Correspondence without Student Enquiries
				if (model.modelId === 1) {
					query.searchTerms.push(
							{"termName" : "taskType",
							 "operator" : "<>",
							 "termValue" : ["STUDENTENQUIRY"]
							}
					);
				}
				
				// Get Student Enquiries
				if (model.modelId === 2) {
					query.searchTerms.push(
							{"termName" : "taskType",
							 "operator" : "=",
							 "termValue" : ["STUDENTENQUIRY"]
							}
					);
				}
				// Get Mid Session Loans
				if (model.modelId === 3) {
					query.searchTerms.push(
							{"termName" : "taskType",
							 "operator" : "=",
							 "termValue" : ["STUDENTLOANAPPLICATION"]
							}
					);
				}
				var jsonData = JSON.stringify(query);
				
			
				_this.restClient.url(_this.$scope.URLS.TASK_LIST_POST.url).method("POST").requestData(jsonData).scope(_this.$scope)//.gadgetConfig(gadgetConfig)
			 	.success(function(response,$scope){
			 		_this.$scope.taskList = response.tasks;

			 		// Filter on work queue
			 		var taskList = new Array();
			 		var qNames = workQ.workQName.replace(/\s/g, "").split(",");
			 		for (const qName of qNames) {
			 			taskList.push( _this.$scope.filterTasks(_this.$scope.taskList, qName));
			 		}
			 		
			 		
			    	// Get the totals for each queue
			    	var count = new Array();
			    	for (const taskQ of taskList) {
			 			count.push(_this.$scope.getCountForDates(taskQ));
			 		}
			    	
			    	// Merge arrays into one on date column
			    	var totalCountTable = _this.$scope.mergeArrays(...count);
			    	
			    	// Get Outstanding tasks
			    	// Updated to use task status as some tasks are being set to complete by admin
			    	// & the taskstatus business data is not being updated
			    	
			    	// Initialise the array
			    	_this.$scope.tasksOutstanding = [];
			    	for (const tasks of taskList) {
			    		_this.$scope.tasksOutstanding.push(tasks.filter(elem => elem.taskStatus === "active"))
			    	}
			    	// Get the totals for each queue
			    	var outstandingCount = new Array();
			    	for (const taskOut of _this.$scope.tasksOutstanding) {
			    		outstandingCount.push(_this.$scope.getCountForDates(taskOut));
			    	}
			    	
			    	// Merge arrays into one on date column
			    	var totalOutstandingTable = _this.$scope.mergeArrays(...outstandingCount);
			    	
			    	// Get Completed tasks
			    	var tasksCompleted = new Array();
			    	for (const comp of taskList) {
			    		tasksCompleted.push(comp.filter(elem => elem.taskStatus === "completed"));
			    	}
			    	
			    	// Get the totals for each queue
			    	var completedCount = new Array();
			    	for (const count of tasksCompleted) {
			    		completedCount.push(_this.$scope.getCountForDates(count));
			    	}
			    	
			    	// Merge arrays into one on date column
			    	var totalCompletedTable =  _this.$scope.mergeArrays(...completedCount);
			    	
			    	// stop the spinner
			    	jQuery('#dataTables-spinner').fadeOut();
			    	// Draw the tables
			    	if (qNames.includes("UG")) {
				    	jQuery("#ta-data-table-totals").DataTable().clear().rows.add(totalCountTable).draw();
				    	jQuery("#ta-data-table-outstanding").DataTable().clear().rows.add(totalOutstandingTable).draw();
				    	jQuery("#ta-data-table-completed").DataTable().clear().rows.add(totalCompletedTable).draw();
				    	jQuery('#data-tables-SST').fadeOut(0);
				    	jQuery('#data-tables-NMSB').fadeOut(0);
				    	jQuery('#data-tables').show();
			    	}
			    	if (qNames.includes("DST1")) {
				    	jQuery("#ta-data-table-totals-SST").DataTable().clear().rows.add(totalCountTable).draw();
				    	jQuery("#ta-data-table-outstanding-SST").DataTable().clear().rows.add(totalOutstandingTable).draw();
				    	jQuery("#ta-data-table-completed-SST").DataTable().clear().rows.add(totalCompletedTable).draw();
				    	jQuery('#data-tables').fadeOut(0);
				    	jQuery('#data-tables-NMSB').fadeOut(0);
				    	jQuery('#data-tables-SST').show();
			    	} 
			    	if (qNames.includes("NMSB")) {
				    	jQuery("#ta-data-table-totals-NMSB").DataTable().clear().rows.add(totalCountTable).draw();
				    	jQuery("#ta-data-table-outstanding-NMSB").DataTable().clear().rows.add(totalOutstandingTable).draw();
				    	jQuery("#ta-data-table-completed-NMSB").DataTable().clear().rows.add(totalCompletedTable).draw();
				    	jQuery('#data-tables').fadeOut(0);
				    	jQuery('#data-tables-SST').fadeOut(0);
				    	jQuery('#data-tables-NMSB').show();
			    	} 

			 		
			 	}).error(function(response,$scope){
			 		_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":"Unable to invoke REST to " + _this.$scope.URLS.TASK_LIST_POST.url,"source":_this.$scope.instance});
				 
			 	}).invoke();
			
			};
			
	
			/**
			 * Filter the array on workQueue.
			 * 
			 * Returns an array of data required for the breakdown table.
			 */
			this.$scope.filterTasks = function (taskArray, workQ) {
				var tasks = new Array(); // Array of tasks to return
				
				for(var i in taskArray){
					if (taskArray[i].taskData) {
						var taskDataArray = taskArray[i].taskData.entry;
						if (taskDataArray) {
							taskDataArray.each(function(taskBusinessDataElement) {
								// Check we are in the right Q
								if (taskBusinessDataElement.key.$ === "workQueue" && 
										taskBusinessDataElement.value.$ === workQ) {
									// get the case-worker or queue if none
									var assignedMatch = ""; // Initialise to empty string
									var assignedArray = taskArray[i].assignedToDisplayList;
									if (typeof assignedArray != "undefined" && Array.isArray(assignedArray) && assignedArray.length > 1) {
										assignedMatch = assignedArray.find(function (value) {return value != null ? !value.startsWith("STEPS") : false;});
									} 
									else {assignedMatch = assignedArray != null ? assignedArray : assignedMatch;}

									// get all relevant data for breakdown table
									tasks.push({
										createdDate: taskDataArray[11].value.$, //dateReceived
										customTaskID: taskArray[i].customTaskID,
										assignedToList: assignedMatch,
										lastAcceptedBy: taskArray[i].lastAcceptedByDisplay,
										workQueue: taskBusinessDataElement.value.$, //workQueue
										lastUpdated: moment(taskArray[i].lastModifiedDate, "DD/MM/YYYY h:mm a").format("DD/MM/YYYY h:mm a"),
										status: taskDataArray[10].value.$, // taskstatus
										taskStatus: taskArray[i].status, // status for filters
										category: taskDataArray[22].value.$ // categoryDisplayLabel
									});
								}
							});
						}
					}
				}
				return tasks;
			};
			
			
			/**
			 * Calculate the count of tasks per day for each work queue.
			 * Note the use of dateReceived as createdDate includes a time element (moment) which we can disregard.
			 * 
			 * Returns an array of objects {createdDate, count}
			 */
			this.$scope.getCountForDates = function(tasks) {
				var workQueue = "";
				const mapCounts = tasks.reduce(function(acc, el) {
					workQueue = el.workQueue;
				    acc[el.createdDate] = acc[el.createdDate] ? ++acc[el.createdDate] : 1;
				    return acc;
				}, {});

				// ES6 does not work in IE
//				const resultArr = Object.keys(mapCounts).map(el => ({
//				    createdDate: el,
//				    count: mapCounts[el]
//				}));
//				const resultArr = Object.keys(mapCounts).map(function(el){return {
//				    createdDate: el,
//				    [workQueue] : mapCounts[el]}
//				});
				//transpiled
				const resultArr = Object.keys(mapCounts).map(function(el){
					obj = {createdDate: el};
					obj[workQueue] = mapCounts[el];
					return obj;
				});

				return resultArr;
			};
			
			/**
			 * Merge arrays of objects on createdDate, add any that exist into a single array.
			 * 
			 * Returns an array of objects
			 */
			this.$scope.mergeArrays = function(...lists) {
				return Object.values(
				        lists.reduce(
				            ( idx, list ) => {
				                list.forEach( ( record ) => {
				                    if( idx[ record.createdDate ] )
				                        idx[ record.createdDate ] = Object.assign( idx[ record.createdDate ], record)
				                    else
				                        idx[ record.createdDate ] = record
				                } )
				                return idx
				            },
				            {}
				        )
				    )
			};

				
			
			
		} catch (exception) {
			console.error("Gadget Exception in defineScope block of TaskAnalytics_3A740870_B710_1039_8C11_1_Controller: " + exception);
		}
	},


});

/*
 * Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
 */
TaskAnalytics_3A740870_B710_1039_8C11_1_Controller.$inject = ['$scope', 'RestServiceProvider', 'EventBus', '$log', 'config','UtilService', 'SharedService', '$routeParams', '$userSettings'];//, '$userSettings'