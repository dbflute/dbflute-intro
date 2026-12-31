/*
 * Copyright 2014-2026 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND,
 * either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
package org.dbflute.intro.app.model.client.document;

import java.util.function.UnaryOperator;

import org.dbflute.intro.app.model.client.database.DbConnectionBox;

/**
 * @author jflute
 * @author deco
 */
public class SchemaSyncCheckMap {

    // ===================================================================================
    //                                                                           Attribute
    //                                                                           =========
    public DbConnectionBox dbConnectionModel;
    public boolean isSuppressCraftDiff;

    // ===================================================================================
    //                                                                         Constructor
    //                                                                         ===========
    public SchemaSyncCheckMap() {
    }

    public SchemaSyncCheckMap(DbConnectionBox dbConnectionModel, boolean isSuppressCraftDiff) {
        this.dbConnectionModel = dbConnectionModel;
        this.isSuppressCraftDiff = isSuppressCraftDiff;
    }

    // ===================================================================================
    //                                                                           to Dfprop
    //                                                                           =========
    /**
     * @param valueEscaper The function to escape control marks in the connection values. (NotNull)
     * @return The schemaSyncCheckMap part of documentMap.dfprop. (NotNull)
     */
    public String convertToDfpropStr(UnaryOperator<String> valueEscaper) {
        final String url = valueEscaper.apply(dbConnectionModel.getUrl());
        final String schema = valueEscaper.apply(dbConnectionModel.getSchema());
        final String user = valueEscaper.apply(dbConnectionModel.getUser());
        final String password = valueEscaper.apply(dbConnectionModel.getPassword());
        return "    ; schemaSyncCheckMap = map:{" + "\n" + //
                "        ; url = " + url + "\n" + //
                "        ; schema = " + (schema != null ? schema : "") + "\n" + //
                "        ; user = " + user + "\n" + //
                "        ; password = " + (password != null ? password : "") + "\n" + //
                "        ; isSuppressCraftDiff = " + isSuppressCraftDiff + "\n" + //
                "    }";
    }
}
