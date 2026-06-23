'use strict';
/**
 * OutputMI
 */

var OutputMI_76FE8790_E3DC_1039_8964_1_Controller = BaseController.extend({
	/**
	 * Object to define the REST URLs to connect to
	 */
	URLS : {
		BC_PROXY : {url: '/rest/bc/proxy', method: 'POST'},
		EMPLOYEE_DETAILS_POST : {url: '/restv2/StEPS_BC_MIReports.EmployeeDetails:getEmployeeDetails/employeeDetails/details', method:'POST', isArray:true},
		SELECTED_EMPLOYEES_POST : {url: '/restv2/StEPS_BC_MIReports.EmployeeDetails:getSelectedEmployeesActivity/selectedEmployees/info', method:'POST', isArray:true}
	},
	/**
	 * Constructor function to handle the initialization of the controller.
	 */
	init: function($scope, restClient, eventBus, log, config, UtilService, SharedService, $routeParams, $userSettings) {
		try {
			/*
			 * Initialize the BaseController with the $scope, eventBus and restClient object
			 */
			this._super($scope, eventBus, restClient, config);
			this.$scope.URLS = this.URLS;
			this.$scope.eventBus = eventBus;
			this.$scope.sharedService = SharedService;
			this.$scope.userSettings = $userSettings;
			this.$scope.restClient = restClient;
			this.$scope.utilService = UtilService;
			this.$scope.instance = "OutputMI_76FE8790_E3DC_1039_8964_1_Controller";
			
			this.$scope.empDetails = new Array();
			this.$scope.selectedEmpsActivity = new Array();
			this.$scope.teamButtons = new Array();
			
			// Get IS params
			this.$scope.IS = config.params.servers.IS_Default;
			
			// Check whether any parameters have been passed through the URL.
			// Those parameters will take precedence over what is available in the user settings
			var startDate = $routeParams.outputStartDate;
			var endDate = $routeParams.outputEndDate;
			
			var range;
			var rangeButtonSelected;
			if (startDate != null && endDate != null) {
				rangeButtonSelected = 'customButton';
				startDate = moment(parseInt(startDate));
				endDate = moment(parseInt(endDate));
			}
			if (rangeButtonSelected == null) {
				rangeButtonSelected = this.$scope.userSettings.get('outputRangeButtonSelected');
				range = this.$scope.userSettings.get('outputDateTimeRange');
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

			this.$scope.userSettings.set('outputRangeButtonSelected', rangeButtonSelected);
			this.$scope.userSettings.set('outputDateTimeRange', { startDate: startDate, endDate: endDate });

			// Switching between tabs no longer redirect the top window location,
			// so the route params need to be deleted when consumed to prevent them
			// taking effect when switching between tabs
			delete $routeParams.outputStartDate;
			delete $routeParams.outputEndDate;


			this.$scope.getEmployeeDetails();


		} catch (exception) {
			console.error("Gadget Exception in init block of OutputMI_76FE8790_E3DC_1039_8964_1_Controller: " + exception);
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
				_this.$scope.userSettings.set('outputDateTimeRange', range);
				_this.$scope.userSettings.set('outputRangeButtonSelected', buttonId);

				if (buttonId === 'customButton') {
					_this.$scope.raiseEvent(); //update the custom dates in the view
				}
				
			};
			
			/**
			 * Fires the table update event.
			 */
			this.$scope.raiseEvent = function() {
				jQuery('#breakdownButton').click(); //update the custom dates in the view
			}

			/**
			 * Go back to employee & date selection
			 */
			this.$scope.hideBreakdown = function() {
				jQuery('#selected-emp-div').fadeOut();
				jQuery('#taskRangeSelector').show()
				jQuery('#page-one').show();
				// Destroy the table to allow dynamic column creation on next employee selection
				jQuery("#selected-emps-table").DataTable().destroy();
				jQuery("#selected-emps-table").empty(); // empty in case the columns change
			}
			

			/**
			 * Go back to selected employees page
			 */
			this.$scope.hideEmployeeBreakdown = function() {
				jQuery('#selected-emp-breakdown-div').fadeOut();
				// Destroy the table to allow dynamic column creation on next employee selection
				jQuery("#selected-emp-breakdown-table").DataTable().destroy();
				jQuery("#selected-emp-breakdown-table").empty(); // empty in case the columns change

				jQuery('#selected-emp-div').show();
			}

			
			/**
			 * Get the list of employee details
			 */

			this.$scope.getEmployeeDetails = function() {
				
				/**
				 * Add more DataTables column options here as they are not applied
				 * quickly enough in the directive initialisation 
				 */
				var opt = {
						"columns" : [
		        	  		{ "data": "FORENAME", "defaultContent": "",
		        	  		  "render": function ( data, type, row ) {
		        			      			return data +' '+ row.SURNAME;
		        			      		},
		        	  		},
		        	  		{ "data": "SURNAME", "visible": false},
		        	  		{ "data": "USERNAME", "defaultContent": ""},
		        	  		{ "data": "TEAM", "defaultContent": ""},
		        	  		{ "data": null,  "defaultContent": "","orderable": false, 
		        	  		  "className": "select-checkbox", "targets": 2
		        	  		},
		        	  	],
		        	  	select: {
				            style:    'os', 
				            selector: 'td:last-child'
		        	  	},
		        	  	"order": [[ 3, "asc" ], [ 1, "asc" ]] // TEAM then SURNAME
				};

				/** 
				 * Add more parameters to the proxy object
				 */
				var proxyObject = {};

				proxyObject.host = _this.$scope.IS.host;
				proxyObject.port = _this.$scope.IS.port;
				proxyObject.protocol = _this.$scope.IS.protocol;
				proxyObject.serverType = _this.$scope.IS.serverType;
				proxyObject.url = _this.$scope.URLS.EMPLOYEE_DETAILS_POST.url;
				proxyObject.requestMethod = _this.$scope.URLS.EMPLOYEE_DETAILS_POST.method;
				
				_this.restClient
					.url(_this.$scope.URLS.BC_PROXY.url)
					.serverAlias("IS_Default")
					.method(_this.$scope.URLS.BC_PROXY.method)
					.remote(true)
					.scope(_this.$scope)
					.proxy(true)
					.cors(false)
					.requestData(proxyObject)
					.success(function(response,$scope){
						_this.$scope.empDetails = response.AS_getAllEmployeeDetailsOutput.results;
						console.log(_this.$scope.empDetails);
						
				    	// Draw the tables
				    	jQuery("#employee-table").DataTable(opt).clear().rows.add(_this.$scope.empDetails).draw();

				    	// Get the teams to setup buttons using Set to strip duplicates
				    	// one liner 
				    	_this.$scope.teamButtons = Array.from([...new Set(_this.$scope.empDetails.map((o) => o.TEAM))]);

				    	/** Agreed that UNKNOWN will be applied to all emps who are NOT to be in a Team
				    	 *  Ops can create new team buttons by removing UNKNOWN and applying a new team
				    	 *  through a service desk call or vice versa
				    	 */
				    	// Remove UNKNOWN & any others we don't need add here
				    	const forRemoval = ["UNKNOWN"]
				    	_this.$scope.teamButtons = _this.$scope.teamButtons.filter(item => !forRemoval.includes(item));
				    	
				    	// Add button for all team members to beginning of array
				    	_this.$scope.teamButtons.unshift("ALL TEAMS");
				    	// Sort the list
				    	_this.$scope.teamButtons.sort();
				    	
				    	for (const team of _this.$scope.teamButtons) {
				    		jQuery("#team-buttons").append(
				    		'<button id="' + team + '" class="btn btn-default"' +
							  'onclick="angular.element(this).scope().getSelectedEmployees(\'' + team + '\');">' + team + '</button>');
				    	}
				    	
			 		
				}).error(function(response,$scope){
					_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":"Unable to invoke REST to " + 
					_this.$scope.URLS.EMPLOYEE_DETAILS_POST.url,"source":_this.$scope.instance});
				 
				}).invoke();


			}
			
			/**
			 * Get the selected employee details
			 */

			this.$scope.getSelectedEmployees = function(team) {
				
				var selectedEmps = new Array();

				// Get the team usernames from the team button selected
				if (team != null && team.length > 0) {
					// If ALL TEAMS selected
					if (team === "ALL TEAMS") {
						var allTeams = Array.from(_this.$scope.teamButtons);
						allTeams.shift(); // Remove 1st element, ALL TEAMS
						allTeams.forEach(function (id) {
							selectedEmps.push.apply(selectedEmps, _this.$scope.empDetails.filter(elem => elem.TEAM === id).map(elem => elem.USERNAME));
						});
					} else {
						selectedEmps = _this.$scope.empDetails.filter(elem => elem.TEAM === team).map(elem => elem.USERNAME);
					}
					
				} else {
					// or get the selected row info from the table
					jQuery("#employee-table").DataTable()
											 .rows({selected: true})
										 	 .every(function (rowIdx, tableLoop, rowLoop ){
													var data = this.data();
													selectedEmps.push(data.USERNAME);
										 	 });
					
				}
				console.log(selectedEmps);
				if (selectedEmps.length > 0) {
					console.log("Draw table!");
					
					// Add single quotes around employee id's, seperated by commas 
					// & store in string var for the SQL call to work in IS
					var result = selectedEmps.map(emp => `'${emp}'`).join(',');
					console.log(result);

					/** 
					 * Add parameters to the proxy object
					 * Provide data in a JSON format with escaped quotes when using the BC proxy
					 */
					var empProxyObject = {"data":"{\"employees\": \"" + result + "\"," +
												 "\"startDate\": \"" + _this.$scope.startDate.format('DD/MM/YYYY') + "\"," +
												 "\"endDate\": \"" + _this.$scope.endDate.format('DD/MM/YYYY') + "\"}"};

					empProxyObject.host = _this.$scope.IS.host;
					empProxyObject.port = _this.$scope.IS.port;
					empProxyObject.protocol = _this.$scope.IS.protocol;
					empProxyObject.serverType = _this.$scope.IS.serverType;
					empProxyObject.url = _this.$scope.URLS.SELECTED_EMPLOYEES_POST.url;
					empProxyObject.requestMethod = _this.$scope.URLS.SELECTED_EMPLOYEES_POST.method;
					
					_this.restClient
						.url(_this.$scope.URLS.BC_PROXY.url)
						.serverAlias("IS_Default")
						.method(_this.$scope.URLS.BC_PROXY.method)
						.remote(true)
						.scope(_this.$scope)
						.proxy(true)
						.cors(false)
						.requestData(empProxyObject)
						.success(function(response,$scope){
							_this.$scope.selectedEmpsActivity = response.getEmployeeActivityForDatesOutput.results;
							console.log(_this.$scope.selectedEmpsActivity);
							
							// Sum all tasks for each date selected
							var empActivityCount = _this.$scope.getEmployeeTotalCountForDates(_this.$scope.selectedEmpsActivity);
							console.log(empActivityCount);
							
							// Merge all employee totals on dates selected
							var empActivityMergedDateCount = _this.$scope.mergeArrays(empActivityCount);
							console.log(empActivityMergedDateCount);
							
							// Setup the table options
							// Set first column
							var columns = [{ title: "Activity Date", data: "activityDate" }];
							
			                // Build the other columns dynamically.
							/**
							 * Operations decided they wanted to see all team members even if they had zero count
							 * so unique keys were replaced with the team members
							 */
							// Get the unique keys for all objects
//			                var columnIds = Object.keys(empActivityMergedDateCount.reduce(function(result, obj) {
//			                	  							return Object.assign(result, obj);
//			                				  }, {}));
			                var columnIds = Array.from(selectedEmps);

			                // Important - note the number of columns for the footer callback to display column totals
			                var columnCount = columnIds.length; 
			                
			                // Create the dynamic footer
			                var footer = jQuery('<tfoot><tr></tr></tfoot>');
			                jQuery("#selected-emps-table").append(footer);

			                // Include the date column & Daily totals column added later, columnCount +2
			                for (i=0; i<columnCount + 2; i++) {
			                	jQuery('tr', footer).append('<th></th>');
			                }
			                
			                console.log(columnIds);
			                
			                // Swap out the employee ID's for names
			                var columnNames = new Array();
			                
			                columnIds.forEach(function (id) {
			                	// This way we create one array
			                	var empRec = _this.$scope.empDetails.find(rec => rec.USERNAME === id);
			                	columnNames.push({id: id, name: empRec.FORENAME + " " + empRec.SURNAME});
			                	// This way we create arrays for each returned value
//			                	columnNames.push(_this.$scope.empDetails.filter(rec => rec.USERNAME === columnIds[id])
//			                											.map(rec => rec.FORENAME + " " + rec.SURNAME));
			                });
			                
			                // Add the employee names as column headers & use IDs for the data.
			                // Make the headers click-able to display employee breakdown table
			                for (var i=0; i<columnNames.length; i++) {
			                    columns.push({
			                    	title: '<a href="javascript:void(0);" onclick="angular.element(this).scope().getEmployeeBreakdown(\'' 
			                    		+ columnNames[i].id + '\');">' + columnNames[i].name + '</a>',
			                    	data: columnNames[i].id,
			                    	defaultContent: "0",
			                    	orderable: false
			                    });
			                };
			                
			                // Add the totals column last
			                columns.push({title: "Daily Totals", 
			                			  data: null, 
			                			  render: function(data, type, row) { 
			                				  			var count = 0;// Sum the row if NaN then 0
			                				  			Object.entries(row).forEach(([key, value]) => count+= (+`${value}`|| 0));
			            	 							return count;
			                			  		  }
			                });
			                console.log(columns);
			                
			                // Setup the table options including
			                // column totals displayed in the table footer
			                // Buttons for copy, excel & print
							var options = {
									 "language"	: 	{
								            "zeroRecords"	: "Nothing found - sorry",
								            "infoEmpty"		: "No records available",
							        },
									colReorder: true,
									order: [[ 0, "desc" ]],
									dom: 'Bfrtlip', // f > filtering input, r > processing , t > table, i > information, p > pagination
							        buttons: [
							        	{extend: 'copy',  title: "", footer: true}, // Set title to stop SAG BC showing on export
							        	{extend: 'excel', title: "", footer: true},
							        	{extend: 'print', title: "", footer: true}
							        ],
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
							            // Exclude the date column start at 1, columnCount +1
							            if (data != null || data.length != 0) {
								            var currentPosition = 0;
								            var dailyTotalPage = 0;
								            var dailyTotal = 0;
								            for (let i = 1; i < columnCount+1; i++) {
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
								            jQuery(api.column(columnCount+1).footer() ).html(
								            	dailyTotalPage +' ('+ dailyTotal +' total)'
								            );
								            
							            }
							        }

							};
							// Add the columns
							options.columns = columns;
							console.log(options);
							
							// Hide page one & date selector & display selected employees table
							jQuery('#page-one').hide(0);
							jQuery('#taskRangeSelector').hide(0)
							jQuery('#selected-emp-div').fadeIn();
							
							jQuery.fn.dataTable.moment('DD/MM/YYYY'); // This sorts the dates using datetime-moment.js
							jQuery("#selected-emps-table").DataTable(options).clear().rows.add(empActivityMergedDateCount).draw();
							
							
						}).error(function(response,$scope){
							_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":"Unable to invoke REST to " + 
							_this.$scope.URLS.SELECTED_EMPLOYEES_POST.url,"source":_this.$scope.instance});
					 
						}).invoke();
				}
			};
			
			
			this.$scope.getEmployeeBreakdown = function(id) {
				console.log("getEmployeeBreakdown invoked with " + id);
				var selectedEmployee = _this.$scope.selectedEmpsActivity.filter(rec => rec.USERNAME === id);
				var selectedEmployeeBreakdown = _this.$scope.getSelectedEmployeeBreakdown(selectedEmployee);
				
				// Check for employees who have zero totals
				var columnCount = 0;
				if (selectedEmployeeBreakdown.length > 0) {
					// Get the column count for footer callback (includes username)
					columnCount = Object.keys(selectedEmployeeBreakdown[0]).length;
				}
				
				
				 // Create the dynamic footer
                var footer = jQuery('<tfoot><tr></tr></tfoot>');
                jQuery("#selected-emp-breakdown-table").append(footer);

                // Include the Daily totals column added later
                for (i=0; i<columnCount; i++) {
                	jQuery('tr', footer).append('<th></th>');
                }
				// Setup the table options
				// Setup columns
				var columns = [{ title: "Activity Date", data: "ACTIVITY_DATE",  defaultContent: "0" },
							   { title: "Applications", data: "APPLICATIONS",  defaultContent: "0", orderable: false },
							   { title: "Correspondence", data: "GENERAL_CORRES", defaultContent: "0", orderable: false },
							   { title: "Student Enquiry", data: "STUD_ENQUIRY",   defaultContent: "0", orderable: false },
							   { title: "AD & CCW", data: "COC_WITHDRAWAL", defaultContent: "0", orderable: false },
							   { title: "Loan Applications", data: "LOANAPPLICATIONS", defaultContent: "0", orderable: false },
							   { title: "NMSB Applications", data: "NMSB_APPS", defaultContent: "0", orderable: false },
							   { title: "NMSB Correspondence", data: "NMSB_CORR",  defaultContent: "0", orderable: false },
							   { title: "NMSB Enquiry", data: "NMSB_ENQUIRY",  defaultContent: "0", orderable: false },
							   { title: "AHP Applications", data: "AHP_APPS", defaultContent: "0", orderable: false },
							   { title: "AHP Correspondence", data: "AHP_CORR", defaultContent: "0", orderable: false },
							   { title: "AHP Enquiry", data: "AHP_ENQUIRY",  defaultContent: "0", orderable: false },
							   { title: "PG Applications", data: "PG_APPS", defaultContent: "0", orderable: false },
							   { title: "PG Correspondence", data: "PG_CORR", defaultContent: "0", orderable: false },
							   { title: "PG Enquiry", data: "PG_ENQUIRY",  defaultContent: "0", orderable: false },
							   { title: "Daily Totals", data: null, 
	                			 render: function(data, type, row) { 
	                				  		var count = 0;// Sum the row if NaN then 0
	                				  		Object.entries(row).forEach(([key, value]) => count+= (+`${value}`|| 0));
	            	 						return count;
	                			  		 }
							   }
				];
				
				
				var columnDefs = [{	className: "dt-head-left", targets: "_all"},{className: "dt-body-justify", targets: "_all"}];	     
							       
				var options = {
						 "language"	: 	{
					            "zeroRecords"	: "Nothing found - sorry",
					            "infoEmpty"		: "No records available",
				        },
						colReorder: true,
						order: [[ 0, "desc" ]],
						dom: 'Bfrtlip', // f > filtering input, r > processing , t > table, i > information, p > pagination
				        buttons: [
				        	{extend: 'copy',  title: "", footer: true}, // Set title to stop SAG BC showing on export
				        	{extend: 'excel', title: "", footer: true},
				        	{extend: 'print', title: "", footer: true}
				        ],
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
					            for (let i = 1; i < columnCount - 1; i++) {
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
					            jQuery(api.column(columnCount - 1).footer() ).html(
					            	dailyTotalPage +' ('+ dailyTotal +' total)'
					            );
					            
				            }
				        }

				};
				// Add the columns
				options.columns = columns;
				options.columnDefs = columnDefs;
				
				// Create the table caption
				var empName = _this.$scope.empDetails.filter(rec => rec.USERNAME === id)
													 .map(rec => rec.FORENAME + " " + rec.SURNAME);

                var caption = jQuery('<caption>' + empName + '</caption>');
                jQuery("#selected-emp-breakdown-table").append(caption);
				
				jQuery('#selected-emp-div').hide(0);
				
				jQuery.fn.dataTable.moment('DD/MM/YYYY'); // This sorts the dates using datetime-moment.js
				jQuery("#selected-emp-breakdown-table").DataTable(options).clear().rows.add(selectedEmployeeBreakdown).draw();
				jQuery('#selected-emp-breakdown-div').fadeIn();
			};
			
			
			/**
			 * Filter out zero count for employee breakdown table.
			 * 
			 * Returns original array objects where count > 0
			 */
			this.$scope.getSelectedEmployeeBreakdown = function(tasks) {
				
				var empsBreakdown = new Array();
				tasks.forEach(function (elem){
					var count = 0;
					Object.entries(elem).forEach(([key, value]) => count += (+`${value}`|| 0));
					if (count > 0) {empsBreakdown.push(elem)}
				});
				return empsBreakdown;
			};
			
			
			/**
			 * Calculate the count of tasks per day for each employee, do not ignore zero counts 
			 * Ops want to see all team members.
			 * 
			 * Returns an array of objects {activity_date: date, employee: count}
			 */
			this.$scope.getEmployeeTotalCountForDates = function(tasks) {
				
				var empsActivity = new Array();
				tasks.forEach(function (elem){
					var count = 0;
					Object.entries(elem).forEach(([key, value]) => count += (+`${value}`|| 0));
					empsActivity.push({activityDate : elem.ACTIVITY_DATE, [elem.USERNAME] : count});
				});
				return empsActivity;
			};
			
			
			/**
			 * Merge arrays of objects on activityDate.
			 * 
			 * Returns an array of objects
			 */
			this.$scope.mergeArrays = function(...lists) {
				return Object.values(
						   lists.reduce(
				               (idx, list) => {
				                   list.forEach((record) => {
					                   if(idx[record.activityDate])
					                      idx[record.activityDate] = Object.assign(idx[record.activityDate], record);
					                   else
					                      idx[record.activityDate] = record;
					               });
					               return idx;
					           },
					           {}
					       ) 
					   );
			};

			
			
		} catch (exception) {
			console.error("Gadget Exception in defineScope block of OutputMI_76FE8790_E3DC_1039_8964_1_Controller: " + exception);
		}
	},

});

/*
 * Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
 */
OutputMI_76FE8790_E3DC_1039_8964_1_Controller.$inject = ['$scope', 'RestServiceProvider', 'EventBus', '$log', 'config', 'UtilService', 'SharedService', '$routeParams', '$userSettings'];