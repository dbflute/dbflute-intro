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
package org.dbflute.intro.app.logic.core;

import org.dbflute.intro.unit.UnitIntroTestCase;

/**
 * WHAT'S UP FROM LAS VEGAS, BABY!!! <br>
 * MapStringLogic has been living life with ZERO TESTS... NOT ANYMORE!!! <br>
 * Control marks? ESCAPED!!! Plain strings? UNTOUCHED!!! null? STILL null!!! JACKPOT!!! <br>
 * <br>
 * ラスベガスからこんにちは。<br>
 * これまで MapStringLogic (DBFlute の map 文字列表現のロジック) にはテストがありませんでしたが、本クラスで追加します。<br>
 * 制御文字がエスケープされること、制御文字を含まない文字列は変換されないこと、null は null のまま返ることを確認します。
 * @author cabos (2026/12/04 Friday at Las Vegas)
 */
public class MapStringLogicTest extends UnitIntroTestCase {

    @Override
    protected boolean isSuppressTestClient() {
        return true;
    }

    /**
     * map 文字列中の制御文字 ({ } = ;) がすべてバックスラッシュでエスケープされることを確認する。<br>
     * 制御文字ではない ! や : はそのまま残る。
     */
    public void test_escapeControlMark_basic() {
        // ## Arrange ##
        MapStringLogic logic = new MapStringLogic();
        inject(logic);

        // ## Act ##
        String escaped = logic.escapeControlMark("map:{ city = LAS VEGAS!!! ; event = re:Invent!!! ; result = JACKPOT!!! }");

        // ## Assert ##
        log("escaped: {}", escaped);
        assertEquals("map:\\{ city \\= LAS VEGAS!!! \\; event \\= re:Invent!!! \\; result \\= JACKPOT!!! \\}", escaped);
    }

    /**
     * 制御文字を含まない文字列は、何も変換されずそのまま返ることを確認する。
     */
    public void test_escapeControlMark_plain() {
        // ## Arrange ##
        MapStringLogic logic = new MapStringLogic();
        inject(logic);

        // ## Act ##
        String escaped = logic.escapeControlMark("WHAT HAPPENS IN VEGAS STAYS IN VEGAS!!!");

        // ## Assert ##
        assertEquals("WHAT HAPPENS IN VEGAS STAYS IN VEGAS!!!", escaped);
    }

    /**
     * null を渡すと null が返ることを確認する。(Javadoc の NullAllowed の仕様どおり)
     */
    public void test_escapeControlMark_null() {
        // ## Arrange ##
        MapStringLogic logic = new MapStringLogic();
        inject(logic);

        // ## Act ##
        String escaped = logic.escapeControlMark(null);

        // ## Assert ##
        assertNull(escaped);
    }
}
