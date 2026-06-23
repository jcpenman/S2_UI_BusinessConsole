'use strict';
//Add your angular modules/services/directives here

TaskAnalytics_3A740870_B710_1039_8C11_1_module.directive('taDataTable',[function(){
	return{
		restrict : 'E,A,C',
		
		link : function($scope,element,attrs,controller){
			
			//convert the String to bool for checkbox selection. Alternatively use ng-true-value / ng-false-value.
			$scope.config.params.paging = eval ($scope.config.params.paging);
			$scope.config.params.ordering = eval ($scope.config.params.ordering);
			$scope.config.params.showInfo = eval ($scope.config.params.showInfo);
			$scope.config.params.stateSave = eval($scope.config.params.stateSave);
			$scope.config.params.scrollX = eval ($scope.config.params.scrollX);
			
			// Setup the options for the tables
			var options = {
					"paging"	:   $scope.config.params.paging,
			        "ordering"	: 	$scope.config.params.ordering,
			        "info"		:   $scope.config.params.showInfo,
			        "order"		: 	[eval($scope.config.params.order)],
			        "stateSave"	: 	$scope.config.params.stateSave,
			        "pagingType":	$scope.config.params.pagingType, // numbers/simple/simple_numbers/full/full_numbers
			        "scrollY" 	: 	$scope.config.params.scrollY,
			        "scrollX" 	: 	$scope.config.params.scrollX,
			        "language"	: 	{
				            "decimal"		: $scope.config.params.decimal,
				            "thousands"		: $scope.config.params.thousands,
				            "lengthMenu"	: $scope.config.params.lengthMenu,
				            "zeroRecords"	: $scope.config.params.zeroRecords,
				            "info"			: $scope.config.params.pagingInfo,
				            "infoEmpty"		: $scope.config.params.infoEmpty,
				            "infoFiltered"	: $scope.config.params.infoFiltered
			        },
			        dom: 'Bfrtip', // f > filtering input, r > processing , t > table, i > information, p > pagination
			        buttons: [
			        	{extend: 'copy',  title: "", footer: true}, // Set title to stop SAG BC showing on export
			        	{extend: 'excel', title: "", footer: true},
			        	{extend: 'print', title: "", footer: true}
			        ], 
			       
			        "deferRender": true, // only create nodes required for view
			        "order": [[ 0, "desc" ]],
			        "columns" : [], // The columns will be added later
			        
			        // This will calculate the column totals and display them in the footer
			        "footerCallback": function (row, data, start, end, display) {
			            var api = this.api(), data;
			 
			            // Remove the formatting to get integer data for summation
			            var intVal = function (i) {
			                return typeof i === 'string' ?
			                    i.replace(/[\$,]/g, '')*1 :
			                    typeof i === 'number' ?
			                        i : 0;
			            };
			            
			            // loop through each column to calculate totals
			            if (data != null || data.length != 0) {
				            var currentPosition = 0;
				            var dailyTotalPage = 0;
				            var dailyTotal = 0;
				            for (let i = 1; i < 4; i++) {
				            	currentPosition = api.colReorder.transpose(i);
					 
					            // Total over all pages
					            total = api
					                .column(currentPosition)
					                .data()
					                .reduce(function (a, b) {
					                    return intVal(a) + intVal(b);
					                }, 0);
					 
					            // Total over this page
					            pageTotal = api
					                .column(currentPosition, { page: 'current'})
					                .data()
					                .reduce(function (a, b) {
					                    return intVal(a) + intVal(b);
					                }, 0);
					 
					            // Update footer
					            jQuery(api.column(currentPosition).footer() ).html(
					                pageTotal +' ('+ total +' total)'
					            );
					            dailyTotalPage += pageTotal;
					            dailyTotal += total; 
				            }
				            // Update Daily Totals footer
				            jQuery(api.column(4).footer() ).html(
				            	dailyTotalPage +' ('+ dailyTotal +' total)'
				            );
				            
			            }
			        }
			}

			jQuery.fn.dataTable.moment('DD/MM/YYYY'); // This sorts the dates using datetime-moment.js
			
			// Set up column data for UG/RUK/EU queues
	        options.columns.push(
	        	 { "data": "createdDate" },
	             { "data": "UG", "defaultContent": "0" },
	             { "data": "RUK", "defaultContent": "0" },
	             { "data": "EU", "defaultContent": "0" },
	             { "data": null, "render": function(data, type, row) { // Sum the row - if NaN then 0
	            	 							return ((+row.UG || 0) + (+row.RUK || 0) + (+row.EU || 0))}
	             }
	        );

			element.find('#ta-data-table-totals').DataTable(options);
			element.find('#ta-data-table-completed').DataTable(options);
			
			// Add buttons column for Outstanding table.
			// As angular requires compiling & we add this button post compile it loses scope
			// so use onclick instead of ng-click & get scope from DOM
			options.columns.push({"data": null, 
								  "render": function(data, type, row) {
									  return '<button id="breakdown" class="btn btn-default"' +
//									  'data-ng-click="getBreakdown(\'' + row.createdDate + '\');">Breakdown</button>'
									  'onclick="angular.element(this).scope().getBreakdown(\'' + row.createdDate + '\');">Breakdown</button>'
			            	 	}});
			element.find('#ta-data-table-outstanding').DataTable(options);
			
			// Set up column data for DST queues
			options.columns = []; // Clear the columns for SST options
			options.columns.push(
	        	 { "data": "createdDate" },
	             { "data": "DST1", "defaultContent": "0" },
	             { "data": "DST2", "defaultContent": "0" },
	             { "data": "DST3", "defaultContent": "0" },
	             { "data": null, "render": function(data, type, row) { // Sum the row if NaN then 0
	            	 							return ((+row.DST1 || 0) + (+row.DST2 || 0) + (+row.DST3 || 0))}
	             }
	        );
			
			element.find('#ta-data-table-totals-SST').DataTable(options);
			element.find('#ta-data-table-completed-SST').DataTable(options);
			
			// Add buttons column for Outstanding table.
			options.columns.push({"data": null, 
								  "render": function(data, type, row) {
									  return '<button id="breakdown" class="btn btn-default"' +
									  'onclick="angular.element(this).scope().getBreakdown(\'' + row.createdDate + '\');">Breakdown</button>'
			            	 	}});
			element.find('#ta-data-table-outstanding-SST').DataTable(options);

			// Set up column data for NMSB queues
			options.columns = []; // Clear the columns for SST options
			options.columns.push(
	        	 { "data": "createdDate" },
	             { "data": "NMSB", "defaultContent": "0" },
	             { "data": "AHP", "defaultContent": "0" },
	             { "data": "PG", "defaultContent": "0" },
	             { "data": null, "render": function(data, type, row) { // Sum the row if NaN then 0
	            	 							return ((+row.NMSB || 0) + (+row.AHP || 0) + (+row.PG || 0))}
	             }
	        );
			
			element.find('#ta-data-table-totals-NMSB').DataTable(options);
			element.find('#ta-data-table-completed-NMSB').DataTable(options);
			
			// Add buttons column for Outstanding table.
			options.columns.push({"data": null, 
								  "render": function(data, type, row) {
									  return '<button id="breakdown" class="btn btn-default"' +
									  'onclick="angular.element(this).scope().getBreakdown(\'' + row.createdDate + '\');">Breakdown</button>'
			            	 	}});
			element.find('#ta-data-table-outstanding-NMSB').DataTable(options);

			// Prepare the breakdown table options - we could have just used the above but
			// as it's a completely different table decided it was cleaner to keep it separate
			var breakdownOptions = {
			        "ordering"	: 	$scope.config.params.ordering,
			        "stateSave"	: 	$scope.config.params.stateSave,
			        "pagingType":	$scope.config.params.pagingType, // numbers/simple/simple_numbers/full/full_numbers
			        "scrollY" 	: 	$scope.config.params.scrollY,
			        "scrollX" 	: 	$scope.config.params.scrollX,
			        "language"	: 	{
				            "decimal"		: $scope.config.params.decimal,
				            "thousands"		: $scope.config.params.thousands,
				            "lengthMenu"	: $scope.config.params.lengthMenu,
				            "zeroRecords"	: $scope.config.params.zeroRecords,
				            "info"			: $scope.config.params.pagingInfo,
				            "infoEmpty"		: $scope.config.params.infoEmpty,
				            "infoFiltered"	: $scope.config.params.infoFiltered
			        },
			        dom: 'Bfrtlip', // f = filtering input, r = processing , t = table, l = length, i > information, p = pagination
			        buttons: [
			        	{extend: 'copy',  title: "", footer: true},
			        	{extend: 'excel', title: "", footer: true},
			        	{extend: 'print', title: "", footer: true}
			        ], 
			        
			        "deferRender": true, // only create nodes required for view
			        "order": [[ 2, "asc" ]],
			        "columns" : [
			        	 { "data": "createdDate" },
			             { "data": "customTaskID", "defaultContent": "0" },
			             { "data": "assignedToList", "defaultContent": "" },
			             { "data": "lastAcceptedBy", "defaultContent": "" },
			             { "data": "workQueue", "defaultContent": "" },
			             { "data": "lastUpdated", "defaultContent": "" },
			             { "data": "status", "defaultContent": "" },
			             { "data": "category", "defaultContent": "" }
			             
			        ],
			        "colReorder": true,
			}
			element.find('#ta-databreakdown-table').DataTable(breakdownOptions);
		}
	}
}]);

TaskAnalytics_3A740870_B710_1039_8C11_1_module.directive('datatabletabset', function() {
	  return {
		    restrict: 'E',
		    transclude: true,
		    scope: { },
		    templateUrl: '/ManagementAnalytics/TaskAnalytics/views/tabset.xhtml',
		    bindToController: true,
		    controllerAs: 'tabsetdemo',
		    controller: function() {
		    	var self = this;
		    	self.tabs = [];
		    	self.addTab = function addTab(tab) {
			    	self.tabs.push(tab);
			    	
			    	if(self.tabs.length === 1) {
			    		tab.active = true
			    	}
		    	};
		    	
		    	self.select = function(selectedTab) {
		    		  angular.forEach(self.tabs, function(tab) {
		    		    if(tab.active && tab !== selectedTab) {
		    		      tab.active = false;
		    		    }
		    		  });
		    		  selectedTab.active = true;
		    	};
		    },
	  }
});


TaskAnalytics_3A740870_B710_1039_8C11_1_module.directive('datatabletab', function() {
	  return {
	    restrict: 'E',
	    transclude: true,
	    template: '<div role="tabpanel" ng-show="active" ng-transclude></div>',
	    require: '^datatabletabset',
	    scope: {
	    	 heading: '@'
	    },
	    link: function(scope, elem, attr, tabsetCtrl) {
	    	 scope.active = false;
	    	 tabsetCtrl.addTab(scope);	
	    }
	  }
});


TaskAnalytics_3A740870_B710_1039_8C11_1_module.directive('processdaterangepicker', ['EventBus', function(EventBus) {
	return {
		restrict: 'E, A, C',
		link: function(scope, element, attr, controller) {

			var current = moment().tz(scope.sharedService.getUserPreferenceByName('currentUserTimeZone'));
			var start;
			var end;
			if (scope.startDate != null && scope.endDate != null) {
				start = scope.startDate;
				end = scope.endDate;
			} else {
				start = current;
				end = current;
			}
			var format = scope.sharedService.getUserPreferenceByName('currentUserDateFormat').toUpperCase() + ' ' +
				scope.sharedService.getUserPreferenceByName('currentUserTimeFormat');

			function updateDates(start, end) {
				scope.updateDateRange({ startDate: start, endDate: end });
			}

			element.daterangepicker({
					locale: {
						applyLabel: scope.i18n.SBPCORI0253,
						cancelLabel: scope.i18n.SBPCORI0205,
						format: 'DD/MM/YYYY', // apply formating to the locale for the daterangepicker_start/_end values
					},
					startDate: start,
					endDate: end,
					maxDate: current,
					timePicker: true,
					format: format,
					timePickerIncrement: 1,
					showDropdowns: true,
					applyClass: 'bc-button',
					cancelClass: 'bc-button bc-button-link'
				}
			);
			element.on('apply.daterangepicker', function(ev, picker) {
				updateDates(picker.startDate, picker.endDate);
			});
		}
	};
}]);